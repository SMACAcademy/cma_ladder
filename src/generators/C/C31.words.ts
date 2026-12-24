/**
 * C31 word templates: product decisions (c1), customers (c2, c3), value added (c4), managing activities
 * (c5), capacity (c6) and activity based budgeting (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c4

const WORTH = {
  yes: { label: 'Value-added', means: 'The customer gets something more from it.' },
  no: { label: 'Non-value-added', means: 'The customer gets nothing more from it.' },
};
const WORK = [
  item('Fitting new brake pads at a car service centre', 'yes', 'no', 'The customer came for this work and pays for it.'),
  item('Painting the body of a pressure cooker', 'yes', 'no', 'The finish is part of what the buyer pays for.'),
  item('Baking the loaves at a bakery', 'yes', 'no', 'Baking changes the goods in the way the customer wants.'),
  item('Teaching a class at a coaching centre', 'yes', 'no', 'It is the very service that learners pay for.'),
  item('Fitting the lens into a camera', 'yes', 'no', 'Without it the camera would not work.'),
  item('Delivering a meal to the home of a customer who asked for it', 'yes', 'no', 'Delivery is part of the service ordered.'),
  item('Moving half-finished frames from one shed to another', 'no', 'yes', 'The frames are no better for having been moved.'),
  item('Keeping goods in the store until an order comes', 'no', 'yes', 'Waiting adds cost and nothing that the customer would pay for.'),
  item('Repainting doors that were scratched in the works', 'no', 'yes', 'It puts right a fault that should not have happened.'),
  item('Counting parts again because the stock records are wrong', 'no', 'yes', 'Better records would make the work needless.'),
  item('Looking for a missing tool before a job can start', 'no', 'yes', 'The search delays the job and adds nothing to it.'),
  item('Typing the same order into two computer systems', 'no', 'yes', 'The second entry gives the customer nothing.'),
  item('Correcting wrong invoices sent to customers', 'no', 'yes', 'Correcting a mistake is a cost of poor work, not a service.'),
];
const pickValue = pickTemplate({
  id: 'C31.pick-by-value',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: { yes: { ...WORTH.yes, chosen: 'Chose work that customers pay for.' }, no: { ...WORTH.no, chosen: 'Chose work that customers would not miss.' } },
  items: WORK,
  asks: { yes: 'Which of these activities adds value for the customer?', no: 'Which of these activities adds NO value for the customer?' },
  hints: ['Would the customer pay for it, or miss it if it were gone?'],
});

const VALUE: Fact[] = [
  fact('An activity adds value if customers would pay for it or would miss it.', 'An activity adds value if it costs the firm a great deal.', 'Value is judged from the side of the customer, not by the money spent.'),
  fact('Some work that adds no value for customers, such as filing tax returns, still has to be done.', 'All work that adds no value for customers can be stopped at once.', 'The law, or the present layout and methods, may require it. The aim is then to do it at the least cost.'),
  fact('Moving and storing half-finished goods usually adds cost without adding value.', 'Moving half-finished goods adds value, because the goods come nearer to the customer.', 'The buyer gets the same article, however often it was moved.'),
  fact('Inspection finds faults but does not make the article better, so firms try to need less of it.', 'More inspection always adds value, because it finds more faults.', 'Work done right the first time serves the customer better than faults found later.'),
  fact('A high cost driver rate is a sign that an activity should be looked at.', 'A high cost driver rate proves that an activity is useless.', 'The rate tells where to look. It does not say whether the work is needed.'),
  fact('Cutting activities that add no value can lower cost without lowering quality.', 'Cost can be cut only by giving customers less.', 'Customers do not notice the end of double entries, long moves or rework.'),
  fact('The same task can add value in one firm and none in another.', 'A task is either value-added in every firm or in none.', 'Polishing is a service at a furniture polisher’s. In a software office it does nothing for the customer.'),
  fact('Listing activities shows waste that department budgets hide.', 'Department budgets already show the cost of each activity.', 'A budget shows salaries and rent. It does not show how much of them went on rework or chasing.'),
];
const valueTf = tfTemplate({ id: 'C31.tf-value-added', conceptId: 'c4', difficulty: 'easy', facts: VALUE, hints: ['Look at the work through the eyes of the customer.'] });
const valueStatements = statementsTemplate({ id: 'C31.statements-on-value', conceptId: 'c4', difficulty: 'complex', about: 'value-added and non-value-added activities', facts: VALUE, hints: ['Watch for “all”, “only” and “always”.'] });

// ---------------------------------------------------------------- c5

const uses = classifyTemplate({
  id: 'C31.name-the-use-of-activity-costs',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    product: { label: 'Product costing', means: 'Product costing finds what one unit of a product or service costs.' },
    customer: { label: 'Customer profitability analysis', means: 'Customer profitability analysis finds what is earned from each customer after the cost of serving that customer.' },
    manage: { label: 'Activity based management', means: 'Activity based management uses activity costs to do the work better or to choose better work.' },
    budget: { label: 'Activity based budgeting', means: 'Activity based budgeting works back from planned output to the activities and resources it needs.' },
  },
  ask: 'Which use of activity costs is this?',
  hints: ['Is the firm costing a product, judging a buyer, improving its work, or planning next year?'],
  items: [
    item('A tile maker charges set-up and design cost to each pattern to find what a box of tiles costs.', 'product', 'manage', 'The aim is the cost of a unit.'),
    item('A hospital finds the cost of one knee operation from the activities it needs.', 'product', 'customer', 'The operation is the service being costed.'),
    item('A paper mill finds that one large buyer, with 300 small orders a year, leaves it nothing.', 'customer', 'product', 'The result is worked out for a buyer, after the cost of serving that buyer.'),
    item('A bank compares what it earns from account holders who use the app with those who come to the branch each week.', 'customer', 'manage', 'It looks at groups of customers and what each costs to serve.'),
    item('A works finds that materials travel two kilometres inside it, and puts the machines closer together.', 'manage', 'budget', 'Knowing what an activity costs leads to a better way of working.'),
    item('Staff learn why goods are sent back, and change the packing so that fewer are.', 'manage', 'customer', 'The number of returns, and so their cost, is brought down at the source.'),
    item('A firm sees the cost of 90 kinds of screws and designs its next model with only 20.', 'manage', 'product', 'Activity costs are used to need less work in the first place.'),
    item('From next year’s sales plan a firm works out 480 deliveries, then the drivers and vans they need.', 'budget', 'manage', 'It goes from output to activities and from activities to resources.'),
    item('The purchase office gets money for the 2,400 orders planned, not last year’s amount plus 5%.', 'budget', 'product', 'The plan rests on the work to be done.'),
  ],
});

const actions = classifyTemplate({
  id: 'C31.which-way-to-cut-activity-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    eliminate: { label: 'Activity elimination', means: 'Elimination stops an activity altogether.' },
    select: { label: 'Activity selection', means: 'Selection chooses the cheaper of several ways of reaching the same end.' },
    reduce: { label: 'Activity reduction', means: 'Reduction does the same activity with less time or fewer resources.' },
    share: { label: 'Activity sharing', means: 'Sharing lets several products or units use one activity.' },
  },
  ask: 'Which way of cutting activity cost is used?',
  hints: ['Is the work stopped, replaced by another way, done with less, or done once for many?'],
  items: [
    item('Suppliers are chosen so well that goods received need no inspection, and the inspection of goods received ends.', 'eliminate', 'reduce', 'The activity is no longer done at all.'),
    item('Finished goods go straight from the line to the lorry, and the finished goods store is closed.', 'eliminate', 'select', 'Storing the goods has stopped altogether.'),
    item('Two designs would do the same job. The firm takes the one that needs one set-up and not four.', 'select', 'reduce', 'Of two ways to the same end, the one with less activity is taken.'),
    item('A firm can sell through many small shops or a few distributors. It takes the second way, which needs far fewer deliveries.', 'select', 'share', 'One of two possible sets of activities is chosen for its cost.'),
    item('New clamps bring the time of a set-up down from 90 minutes to 25.', 'reduce', 'eliminate', 'The set-up is still done, but in less time.'),
    item('A better layout cuts the distance over which parts are moved by two thirds.', 'reduce', 'eliminate', 'Parts still have to be moved, only less far.'),
    item('A new lamp uses the same switch and wire as the old one, so no new parts need to be ordered or listed.', 'share', 'select', 'Two products use the same buying and record work.'),
    item('Three branches close their small billing sections and use one common section.', 'share', 'eliminate', 'Billing goes on, and one section now serves all three.'),
    item('Two lots of the same paint for different customers are mixed in one batch.', 'share', 'reduce', 'One set-up and one check serve both orders.'),
  ],
});

// ---------------------------------------------------------------- c2 and c3

const CUSTOMERS: Fact[] = [
  fact('Two customers who buy the same goods for the same amount can earn the firm very different profits.', 'Two customers who buy the same goods for the same amount earn the firm the same profit.', 'One may send many small, urgent orders and return goods; the other may not.'),
  fact('Discounts, small orders and urgent deliveries all lower the profit from a customer.', 'Discounts lower the profit from a customer, but the number of orders does not matter.', 'Each order has to be handled, packed and delivered.'),
  fact('A large customer can cause a loss.', 'The customers with the largest sales are always the most profitable.', 'Large buyers often win large discounts and ask for special service.'),
  fact('A few customers often earn most of the profit, and some take part of it away again.', 'Profit is usually spread over customers in proportion to sales.', 'The cost of serving customers differs far more than the goods they buy.'),
  fact('The cost of running the head office is best left out when single customers are compared.', 'The cost of running the head office should be shared among customers by sales, to find what each one causes.', 'No customer causes it. Sharing it by sales would only hide the differences.'),
  fact('Knowing the cost to serve helps a firm to set delivery charges and a smallest order size.', 'The cost to serve matters to the accounts but gives no help in dealing with customers.', 'It shows which habits of a customer cost money, and how much.'),
  fact('Customers can be costed with the same drivers in a bank or a hospital as in a trading firm: visits, calls, orders.', 'Customer profitability can be worked out only by firms that sell goods.', 'Any body that serves people in different ways can cost the service.'),
];
const customers = factTemplate({ id: 'C31.true-of-customer-profit', conceptId: 'c2', difficulty: 'easy', about: 'the profit earned from customers', facts: CUSTOMERS, hints: ['What does a customer cause besides sales?'] });

const DEAL: Scene[] = [
  {
    stem: 'A customer buys goods worth ₹ 12,00,000 a year with a good margin, but in 400 small orders, and leaves a loss after the cost to serve. The buyer is friendly and wants to stay. What should the firm try first?',
    correct: 'Agree on fewer, larger orders, or a charge for each small order',
    wrong: [
      err('Stop selling to the customer from the next month', 'Gave up a customer whose orders could be made to pay.', 'The goods earn a good margin. The loss comes from the number of orders, which can be changed.', true),
      err('Offer a larger discount to win more such orders', 'Made the loss worse.', 'More orders of the same size add more handling cost than margin.'),
      err('Move the cost of small orders to other customers', 'Hid the loss.', 'The firm would lose just as much and would no longer see why.'),
    ],
    why: 'The loss comes from the way of ordering. The mildest cure that removes the cause comes first.',
  },
  {
    stem: 'A buyer with high margin and low cost to serve gives a firm a quarter of its profit. A rival has begun to visit the buyer. What is the best use of the customer study?',
    correct: 'Give this buyer better service, since a loss here would hurt the most',
    wrong: [
      err('Do nothing, since the study shows that this customer is safe', 'Read a profit as a promise.', 'The study shows how much there is to lose, not that it will last.', true),
      err('Raise the price to this buyer, since a high margin is accepted', 'Risked the best customer.', 'A rival is already offering an alternative.'),
      err('Move sales staff to the customers who now cause a loss', 'Sent effort where it earns least.', 'The profitable customer is the one worth protecting.'),
    ],
    why: 'Customer profitability shows whom to keep as well as whom to change. The customers who earn the most deserve the most care.',
  },
  {
    stem: 'A new customer, a fast-growing chain of shops, leaves a small loss in its first year because of set-up visits and trial orders. What should the firm bear in mind?',
    correct: 'One year may mislead: look at the profit expected over the whole relation',
    wrong: [
      err('A customer with a loss should be dropped, or others will ask for the same', 'Judged a long relation by its first year.', 'The first visits and trials will not come back each year.', true),
      err('Growth always turns a loss into a profit, so no study is needed', 'Trusted growth blindly.', 'If each order loses money, more orders lose more. The cause must be known.'),
      err('Costs of the first year should be left out of the customer’s account', 'Hid a real cost.', 'They were caused by this customer. They should be shown, and seen for what they are.'),
    ],
    why: 'Costs of winning a customer fall in the first year and the margins come later. A single year is too short to judge by.',
  },
  {
    stem: 'A customer returns goods often. The study shows that most returns come from wrong sizes sent by the firm’s own store. What follows?',
    correct: 'The firm should mend its own picking, not charge the customer for returns',
    wrong: [
      err('The customer should be charged for each return, as the driver shows', 'Blamed the customer for the fault of the firm.', 'The driver shows where cost arises. The cause here lies in the store.', true),
      err('The returns should be left out of the study', 'Hid a cost that can be cut.', 'Seeing the cost of returns is what brings the fault to light.'),
      err('Returns should be charged to all customers by sales', 'Spread the cost and lost the message.', 'Nobody would then ask why the goods come back.'),
    ],
    why: 'An activity cost asks a question: why is this work needed? The answer may lie inside the firm.',
  },
  {
    stem: 'A customer leaves a loss of ₹ 40,000 after a full share of delivery cost. The vans and their drivers would be there without this customer. No other work is in sight for them. What should the firm see before it ends the sales?',
    correct: 'How much of the cost would really end if the customer left',
    wrong: [
      err('That ending the sales will raise profit by ₹ 40,000', 'Took all the cost charged as cost that can be saved.', 'The pay of the drivers goes on. Only fuel and some other costs would end.', true),
      err('That delivery cost has been charged to the wrong customer', 'Doubted the costing and not its use.', 'The customer did use the vans. The point is whether the money would be saved.'),
      err('That a customer with a loss must never be dropped', 'Made a rule out of one case.', 'If the costs can be saved, or the vans used elsewhere, ending the sales may be right.'),
    ],
    why: 'Activity costing shows what a customer uses. A decision needs to know what would change, and committed costs often would not, at least for a time.',
  },
  {
    stem: 'Ten large distributors and 900 small shops bring a firm the same total sales. The shops leave a small loss after the cost of orders and deliveries. They also make the brand known in every town. What is a sound next step?',
    correct: 'Serve the small shops through the distributors or by orders on an app',
    wrong: [
      err('Close the small shops’ accounts and accept that the brand is seen less', 'Took the last step before the others.', 'The loss comes from the way they are served, and a cheaper way may turn it round.', true),
      err('Share all delivery cost by sales, so that both groups look alike', 'Hid the difference that the study found.', 'The small shops would go on costing more than they bring in.'),
      err('Send more sales staff to the shops until their orders grow', 'Added cost to a group that already loses money.', 'Visits to 900 shops are among the costs that cause the loss.'),
    ],
    why: 'A cheaper channel keeps the sales and the name of the brand, and removes most of the orders and trips that the firm handles itself.',
  },
  {
    stem: 'A firm charges every customer the same ₹ 200 for delivery. The study shows that a normal delivery costs ₹ 180 and an urgent one ₹ 900. Two buyers ask for urgent delivery every week. What change follows most directly?',
    correct: 'Set a separate, higher charge for urgent delivery',
    wrong: [
      err('Raise the charge for every delivery to the average cost', 'Made the careful customers pay for the others.', 'An average charge gives nobody a reason to ask for fewer urgent deliveries.', true),
      err('Stop all urgent deliveries from now on', 'Refused a service that customers may gladly pay for.', 'If the two buyers pay what it costs, nothing is lost.'),
      err('Give the two buyers a discount for ordering often', 'Rewarded the costly habit.', 'Frequent urgent orders are what causes the cost.'),
    ],
    why: 'A charge that follows the cost lets each buyer choose. Those who need speed pay for it, and the others plan ahead.',
  },
  {
    stem: 'After discount, a chain of hotels leaves ₹ 9,00,000 a year and costs ₹ 2,00,000 to serve. It asks for another 3% discount on sales of ₹ 60,00,000 and offers to order once a week and not every day, which would save half the cost to serve. What should the firm answer?',
    correct: 'Refuse as it stands: ₹ 1,80,000 is asked for a saving of ₹ 1,00,000',
    wrong: [
      err('Accept, as the cost to serve would fall by half', 'Looked at one side of the offer.', 'Half the cost to serve is ₹ 1,00,000, but 3% of sales is ₹ 1,80,000.', true),
      err('Accept, as ₹ 7,00,000 a year is a good profit that must not be risked', 'Did not weigh the offer.', 'The firm can make another offer, such as a discount of about 1½%.'),
      err('Refuse any discount, as discounts always lower profit', 'Made a rule that is too strict.', 'A discount below the saving would leave both sides better off.'),
    ],
    why: 'Activity costs put a value on what a customer offers to change. Here a discount of up to ₹ 1,00,000, or about 1.67% of sales, would leave the firm no worse off.',
  },
  {
    stem: 'A wholesaler finds that 15 of its 200 customers cause losses. The sales head proposes to pay the sales team by the profit from each customer in place of sales. What is the main gain?',
    correct: 'The team will care about order size, returns and discounts too',
    wrong: [
      err('The team will bring in more sales of every kind', 'Expected what the old scheme rewarded.', 'Pay by sales rewards volume. Pay by profit rewards sales that are worth making.', true),
      err('The 15 customers will leave without being asked', 'Expected customers to react to a pay scheme.', 'They will notice only what the team does, such as new terms.'),
      err('The cost of orders and deliveries will no longer need to be measured', 'Took away the base of the scheme.', 'Profit from a customer cannot be found without these costs.'),
    ],
    why: 'People attend to what they are paid for. A scheme based on sales alone rewards large discounts and small, urgent orders.',
  },
];
const deal = sceneTemplate({ id: 'C31.what-to-do-with-a-customer', conceptId: 'c3', difficulty: 'medium', scenes: DEAL, hints: ['What causes the result, and what would change if the firm acted?'] });

// ---------------------------------------------------------------- c6 and c7

const CAPACITY: Fact[] = [
  fact('A rate set on practical capacity does not load the work done with the cost of idle capacity.', 'A rate set on practical capacity hides the cost of idle capacity.', 'Idle capacity is shown as a separate figure, and somebody can be asked about it.'),
  fact('If a rate is found from the work actually done, it rises when work falls.', 'If a rate is found from the work actually done, it falls when work falls.', 'The same fixed cost is spread over fewer units of work.'),
  fact('Doing an activity less often may only turn used capacity into unused capacity.', 'Doing an activity less often always cuts spending in the same proportion.', 'Salaries and rent go on until posts or space are given up or put to other use.'),
  fact('Practical capacity allows for rests, repairs and training.', 'Practical capacity is what could be done if work never stopped.', 'It is often taken as about 80% to 85% of the time paid for.'),
  fact('Materials and fuel for an activity are bought as needed, so they leave hardly any unused capacity.', 'Materials and fuel for an activity are committed cost, so they are the main source of unused capacity.', 'Unused capacity arises where a resource is paid for ahead of its use, as with permanent staff.'),
  fact('Unused capacity can be put to new work, or given up.', 'Unused capacity costs nothing, so managers need not act on it.', 'The money is spent in either case. Managers can only see to it that it brings something in or is saved.'),
  fact('Raising prices because rates went up with falling volume can drive away still more customers.', 'When volume falls, prices should be raised to recover the higher overhead rate.', 'Each rise costs more volume, and the rate goes up again. Rates on practical capacity avoid this trap.'),
];
const capacity = statementsTemplate({ id: 'C31.statements-on-capacity', conceptId: 'c6', difficulty: 'medium', about: 'the capacity of an activity', facts: CAPACITY, hints: ['The money is spent when the capacity is provided, not when it is used.'] });

const BUDGETS: Fact[] = [
  fact('Activity based budgeting starts from planned output and works back to activities and then to resources.', 'Activity based budgeting starts from last year’s spending of each department.', 'Costing goes from resources to products; budgeting goes the other way.'),
  fact('It can show that a department has more staff than the planned work needs.', 'It cannot say anything about the number of staff a department needs.', 'The planned number of driver units, set against what one person can do, gives the staff needed.'),
  fact('If larger batches are planned, the budget for set-ups falls even though output is the same.', 'If output is the same, the budget for set-ups stays the same whatever the batch size.', 'Set-ups follow the number of batches.'),
  fact('It tells a manager what work the money is meant to pay for.', 'It gives a manager a sum of money without saying what work it covers.', 'Each amount is tied to a number of orders, set-ups or visits.'),
  fact('It needs good data on drivers, and takes more work than adding a percentage to last year.', 'It is quicker to prepare than a budget that adds a percentage to last year.', 'Drivers and resources must be measured and kept up to date.'),
  fact('A budget of last year plus a percentage carries old waste forward.', 'A budget of last year plus a percentage removes old waste.', 'It takes for granted that last year’s work was all needed.'),
  fact('Committed costs, such as salaries, change in steps when the planned work changes.', 'Every activity cost changes in proportion to the planned work.', 'A person or a machine is added or given up as a whole.'),
];
const budgets = factTemplate({ id: 'C31.true-of-activity-budgets', conceptId: 'c7', difficulty: 'medium', about: 'activity based budgeting', facts: BUDGETS, hints: ['It turns the path of activity based costing round.'] });

// ---------------------------------------------------------------- c1

const DECIDE: Scene[] = [
  {
    stem: 'After the change to activity based costing, a special valve made in small lots shows a cost of ₹ 940. It sells at ₹ 800. Only two firms in the country can make it. What should be looked at first?',
    correct: 'Whether buyers would accept a higher price for so special a product',
    wrong: [
      err('How to end the production of the valve quickly', 'Went to the last step first.', 'A product that few can make may bear a higher price. Dropping it comes only if price and cost cannot be changed.', true),
      err('Whether the old costing system showed a lower cost', 'Looked for comfort in the old figure.', 'The old figure left out most of what the small lots cause.'),
      err('How to sell many more valves at the present price of ₹ 800', 'Added to the loss.', 'More small lots at this price lose more money.'),
    ],
    why: 'With only two makers, buyers have little choice, so the price is the first thing to test. Larger lots or a simpler design may help as well.',
  },
  {
    stem: 'The set-up cost charged to a product at the driver rate is ₹ 90,000 a year. Most of it is the pay of permanent setters. A manager says that dropping the product will save ₹ 90,000. What is wrong?',
    correct: 'The rate shows what the product uses, not what would be saved at once',
    wrong: [
      err('Nothing is wrong, because a cost driver shows the cost that a product causes', 'Read a long-run cost as a saving in the near future.', 'Permanent setters are paid until posts are cut or put to other work.', true),
      err('Set-up cost is fixed, so it should not have been charged to the product', 'Threw away useful information.', 'Over a longer time the number of setters does follow the number of set-ups.'),
      err('Set-up cost would be saved only if every product were dropped', 'Went too far the other way.', 'Fewer set-ups can free one post or more, and the time can be used elsewhere.'),
    ],
    why: 'Driver rates suit questions on pricing and product mix over a longer time. For a decision with effect this year, ask which costs would really change.',
  },
  {
    stem: 'A design team may use either 60 special screws that suit each part exactly, or 12 standard ones. The special screws are ₹ 200 cheaper for each machine. What does activity based costing add to the decision?',
    correct: 'The cost of ordering, storing and listing 48 more kinds of parts',
    wrong: [
      err('Nothing, as the cheaper screws give the lower product cost', 'Looked at material cost alone.', 'Each kind of part has to be bought, stored, checked and kept on the lists.', true),
      err('The labour cost of the design team in the present month', 'Chose a cost that is the same for both.', 'The team is paid whichever screws it selects.'),
      err('A share of works rent for each kind of screw', 'Brought in a cost that does not change.', 'Rent does not depend on the choice of screws.'),
    ],
    why: 'Part numbers drive support work. Designers who know the cost of one more part number tend to use common parts.',
  },
  {
    stem: 'A firm can make a cover itself or buy it. The bought cover costs more than material, labour and power in the works. Its own covers need 40 set-ups and 90 inspections a year, now done by staff on overtime. What should the comparison include?',
    correct: 'The overtime for set-ups and inspections that buying would save',
    wrong: [
      err('Only material, labour and power, as overhead is fixed', 'Treated all overhead as fixed.', 'The overtime is paid because of these set-ups and inspections, and would end.', true),
      err('A full share of all works overhead, at the rate per labour hour', 'Used a rate that does not show what would change.', 'Rent and other facility cost go on in either case.'),
      err('Nothing more, as the price of the bought cover settles it', 'Compared the wrong figures.', 'The price must be set against everything that buying would save.'),
    ],
    why: 'Activity costs show savings that a volume-based view misses. Here they are real savings, because the overtime would stop.',
  },
  {
    stem: 'Two products have the same cost per unit under activity based costing. Product M’s cost is mostly unit-level, and Product N’s mostly batch-level. The firm can double the size of its batches at no cost. Which will gain more?',
    correct: 'Product N, since its batch-level cost per unit would halve',
    wrong: [
      err('Product M, since unit-level cost per unit falls with volume', 'Took unit-level cost as fixed in total.', 'Unit-level cost per unit stays about the same, whatever the batch.', true),
      err('Both equally, since their cost per unit is the same', 'Looked at the total and not at what it is made of.', 'The make-up of the cost decides what a larger batch will do.'),
      err('Neither, since output in total does not change', 'Thought that only total output matters.', 'With the same output in larger batches, there are fewer set-ups.'),
    ],
    why: 'Levels of cost show which action helps. Larger batches cut batch-level cost, better methods cut unit-level cost, and fewer models cut product-level cost.',
  },
  {
    stem: 'Set-up time falls from 6 hours to 2 after a change of method. The works had always made large batches “to spread the set-up cost”. What does the lower set-up cost now allow?',
    correct: 'Smaller batches and less stock, at no more set-up cost than before',
    wrong: [
      err('Still larger batches, since each set-up is now cheaper', 'Drew the wrong lesson.', 'The reason for large batches was a costly set-up. That reason has become weaker.', true),
      err('Smaller batches only if the price of the product is raised', 'Tied the batch size to the price.', 'Three short set-ups now take the time of one long one, so no higher price is needed.'),
      err('No change, since the size of a batch does not affect cost', 'Forgot batch-level cost.', 'Set-up cost per unit depends on it, and so does the stock that is held.'),
    ],
    why: 'When batch-level work becomes cheap, the firm can make what is needed when it is needed. Stock, storage and old goods fall as well.',
  },
  {
    stem: 'A firm bids for government orders at activity based cost plus 10%. A rival with the same methods still quotes full cost at a rate per labour hour. Which bids is the firm likely to lose to this rival?',
    correct: 'Those for small, complex orders, which the rival underprices',
    wrong: [
      err('Those for large, simple orders, which the rival underprices', 'Turned the effect of one rate round.', 'A rate per labour hour overcharges large, simple orders, so the rival asks too much there.', true),
      err('None, as a truer cost always gives a lower price', 'Expected truer to mean lower.', 'Activity costs raise the cost of small, complex orders.'),
      err('All kinds alike, as total overhead is the same in both firms', 'Looked at the total only.', 'The two methods divide the same total between the orders in different ways.'),
    ],
    why: 'The rival wins work that costs more than it brings, and loses work on which it could have earned. Losing such bids is no harm to the firm.',
  },
  {
    stem: 'A bank charges ₹ 40 for every payment made at the counter, its activity based cost, and nothing for payments by phone, which cost it ₹ 1. Old account holders are upset. What does the costing itself tell the bank?',
    correct: 'What each way of paying costs; the charge itself is a decision of policy',
    wrong: [
      err('That the bank must charge ₹ 40, as this is the true cost', 'Let the cost decide the price.', 'Cost is one point. Service, fairness and the law count as well.', true),
      err('That counters should be closed, since phones are cheaper', 'Went from one figure straight to a strategy.', 'Some people cannot use a phone, and much of the counter cost would go on for a time.'),
      err('That payments by phone earn a profit of ₹ 39 each', 'Took a difference in cost for a profit.', 'The bank earns nothing directly on them. It spends less.'),
    ],
    why: 'Activity costs inform a decision; they do not make it. Managers still have to think of customers, rivals and duty to the public.',
  },
  {
    stem: 'A furniture maker has 180 models. The study shows that each model costs ₹ 25,000 a year in drawings, parts lists and samples, however few are sold. Sixty models sell under ten pieces a year. What do the figures suggest?',
    correct: 'Cut the number of slow models, or price them to cover this cost',
    wrong: [
      err('Make the slow models in larger batches', 'Chose a cure for batch-level cost.', 'The ₹ 25,000 arises for the model, not for each batch. Larger batches would only pile up stock.', true),
      err('Spread the ₹ 25,000 over all pieces of all models', 'Hid the cost of variety.', 'Fast models would then pay for the slow ones, and nobody would see it.'),
      err('Train the workers to make the slow models faster', 'Chose a cure for unit-level cost.', 'Drawings and lists take the same time, however fast a piece is made.'),
    ],
    why: 'Product-level cost depends on the number of models. At ten pieces a year, each piece of a slow model carries at least ₹ 2,500 of it.',
  },
];
const decide = sceneTemplate({ id: 'C31.decisions-with-activity-costs', conceptId: 'c1', difficulty: 'complex', scenes: DECIDE, hints: ['Which costs would really change with the decision?'] });

export const wordTemplates: Template[] = [pickValue, valueTf, uses, customers, actions, deal, capacity, budgets, valueStatements, decide].map((t) => twoMarks(t as Template) as Template);
