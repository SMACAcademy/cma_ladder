/** K21 word templates: the three analyses (c5), terms (c1), capacity (c2, c3), value (c4), the two systems (c6) and whether the method is worth its cost (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K21.shared';

type Look = 'driver' | 'activity' | 'performance' | 'costing';
const whichAnalysis = classifyTemplate<Look>({
  id: 'K21.which-analysis-is-it',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    driver: { label: 'Cost driver analysis', means: 'It asks why an activity has to be done at all, or so often: the cause behind it.' },
    activity: { label: 'Activity analysis', means: 'It lists what is done and sorts it into work that adds value and work that does not.' },
    performance: { label: 'Performance analysis', means: 'It sets measures and goals for how well an activity is done, and follows them.' },
    costing: { label: 'Product costing', means: 'It charges the cost of activities to products or services.' },
  },
  ask: 'Which step of working with activity costs is this?',
  hints: ['Is somebody looking for a cause, sorting work, measuring it, or charging it to a product?'],
  items: [
    item('Old stock fills a store. A team asks why, and finds that nobody was ever shown how to report slow goods.', 'driver', 'activity', 'It goes back to the cause of the full store: missing training.'),
    item('Urgent orders cost a printer much overtime. The planner traces most of them to one sales form that has no field for the date.', 'driver', 'performance', 'The cause of the urgent orders is found.'),
    item('A works manager asks why there are 40 set-ups a week, and learns that lots were made small because an old shelf could not hold more.', 'driver', 'activity', 'The question is why so many set-ups arise.'),
    item('A hospital wants to know what makes patients come back for a second test. Labels had been mixed up at the desk.', 'driver', 'costing', 'It looks for what sets off the second test.'),
    item('Staff of a purchase office write down each step from request to payment and mark those that a supplier or a user would miss.', 'activity', 'performance', 'Steps are listed and sorted by the value that they add.'),
    item('A list shows that of nine steps for a claim, four only pass the file from desk to desk.', 'activity', 'driver', 'Work without value is told apart from work with value.'),
    item('A bakery walks along the way of a loaf and sorts baking, packing, waiting and carrying into useful and useless work.', 'activity', 'driver', 'The work is sorted by what the buyer gets from it.'),
    item('Two managers argue whether checking an invoice twice gives the customer anything.', 'activity', 'costing', 'The question is whether the step adds value.'),
    item('The goods inward section now reports hours from lorry to shelf each week, with 4 hours as its goal.', 'performance', 'activity', 'A measure and a goal are set for the activity.'),
    item('A call centre follows cost per call, waiting time and calls solved at the first try.', 'performance', 'costing', 'Cost, time and quality of the activity are measured.'),
    item('A set-up team compares its minutes per set-up with those of the best shift and marks the trend on a board.', 'performance', 'driver', 'The team measures how well the activity is done.'),
    item('A tile maker charges ₹ 1,800 for a set-up and ₹ 240 for an inspection to each pattern that it makes.', 'costing', 'performance', 'Rates carry the cost of activities to the patterns.'),
    item('A clinic adds the cost of booking, scan and report to find what one scan costs.', 'costing', 'activity', 'The scan is the service that is being costed.'),
  ],
});

type Advice = 'install' | 'simple' | 'merge' | 'refresh';
const worthHaving = classifyTemplate<Advice>({
  id: 'K21.what-to-do-with-the-costing-system',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    install: { label: 'Bring in activity based costing', means: 'It helps where overhead is large and products or customers use it in very different ways.' },
    simple: { label: 'Keep the one simple rate', means: 'One rate is enough where products are alike, overhead is small, or nothing would be decided otherwise.' },
    merge: { label: 'Use fewer pools and drivers', means: 'This is the cure if the system has grown too detailed for what it tells.' },
    refresh: { label: 'Update the pools, drivers and rates', means: 'This is the cure if the work has changed since the system was built.' },
  },
  ask: 'What is the best advice on the costing system?',
  hints: ['Is overhead large and unevenly used? Does the firm already use activity rates?'],
  items: [
    item('A maker of one kind of brick has overhead of 12% of its cost, nearly all of it depreciation of the kiln. It uses one rate a brick.', 'simple', 'install', 'Every brick uses the plant in the same way, so all methods give the same cost.'),
    item('A maker of 300 kinds of valves, in lots of 5 to 5,000, spreads overhead on labour hours. Overhead is five times the wages.', 'install', 'simple', 'Overhead is large, and small lots use much more of it than their labour hours show.'),
    item('A firm of lawyers, engineers and accountants bills all work at one overhead rate an hour. Some cases need experts, travel and much research, and others none.', 'install', 'simple', 'The services use the resources of the firm very unevenly.'),
    item('Two hand-made rugs of the same size earn high margins. Weavers’ pay is nine tenths of their cost, and prices are set by the market.', 'simple', 'install', 'There is little overhead to charge, and no decision hangs on it.'),
    item('A hospital charges each patient the same sum a day for overheads. Some stay for rest and others go through six departments.', 'install', 'refresh', 'Patients use very different activities.'),
    item('A firm loses every bid for large lots and wins every bid for tiny ones. It spreads set-up and design cost on machine hours.', 'install', 'simple', 'The pattern of bids shows that small lots are priced too low and large ones too high.'),
    item('A toy maker has 160 pools with 90 drivers. Collecting the data keeps four people busy, and 12 pools hold 88% of the cost.', 'merge', 'refresh', 'Most of the pools cost more to run than they tell.'),
    item('Two activities of a dairy, cleaning and rinsing, are always done together and in the same number. Each has its own pool, driver and form.', 'merge', 'refresh', 'What always moves together can share a pool without any loss of accuracy.'),
    item('Workers of a printer fill in a time sheet every ten minutes for 70 activities. The managers use only six of the rates.', 'merge', 'simple', 'Detail that nobody uses is a cost without a benefit.'),
    item('The activity rates of a plant are five years old. Since then robots have taken over the set-ups, and the inspectors have left.', 'refresh', 'merge', 'The rates still describe work that is no longer done in this way.'),
    item('A courier firm set its rates before half its customers began to book on an app. Every booking is still charged as a phone call.', 'refresh', 'install', 'The activity has changed, so its driver and rate no longer fit.'),
    item('An activity study of a mill was made once, by an adviser, and praised. New machines came in the next year, and the figures are still in use.', 'refresh', 'merge', 'Without upkeep, a good system becomes a wrong one.'),
  ],
});

const terms = matchTemplate({
  id: 'K21.match-the-term',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of activity based costing with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Cost object', 'What is to be costed: a product, a service or a customer'],
    ['Resource driver', 'Leads the cost of a resource into the activities that use it'],
    ['Activity driver', 'Leads the cost of an activity to the products that cause it'],
    ['Cost pool', 'All the cost of one activity, gathered in one place'],
    ['Support activity', 'Work that serves other activities, not the product itself'],
    ['Primary activity', 'Work that serves the product or the customer directly'],
    ['Practical capacity', 'What the people and machines can do after normal breaks'],
    ['Intrinsic cost', 'The normal cost of the work at normal capacity'],
    ['Legacy cost', 'Cost that comes from old rules and habits and adds no value'],
    ['Value-added cost', 'Cost of the work that the customer needs, at the proper rate'],
    ['Root cause', 'The first event from which a chain of needless work begins'],
    ['Activity dictionary', 'The list of all activities, each with a short description'],
  ],
  hints: ['Start with the terms that you are sure of.'],
});

const SYSTEMS: Fact[] = [
  fact('Activity based costing changes how overheads are charged, and leaves direct material as it was.', 'Activity based costing changes how direct material is charged to a product.', 'Direct costs are traced to the product in both systems.'),
  fact('With one overhead rate on volume, products in large batches often carry cost that small batches cause.', 'With one overhead rate on volume, products in small batches often carry cost that large batches cause.', 'A set-up costs the same for 20 units as for 2,000, but the rate charges the 2,000 a hundred times as much.'),
  fact('Both systems spread the same total overhead if no unused capacity is shown apart.', 'Activity based costing lowers the total overhead as soon as it is brought in.', 'Costing divides cost. Only a change in the work, or in what is paid for, can lower it.'),
  fact('If the material cost of one product falls, a rate based on material moves overhead to the other product.', 'If the material cost of one product falls, a rate based on material leaves the overhead of the other product unchanged.', 'The total is spread over a smaller base, so the product that has not changed looks dearer.'),
  fact('A rate for each department helps little if products use the department in the same proportion as before.', 'A rate for each department always gives the same cost as activity based costing.', 'Set-ups and orders inside a department still follow batches, not hours.'),
  fact('Activity rates are averages: a hard set-up and an easy one may be charged alike.', 'Activity rates show the exact cost of each single set-up.', 'A driver that measures time, or two kinds of set-up, brings the charge closer.'),
  fact('An average of past work belongs to the mix that was made then, and a new mix may need other amounts of each activity.', 'If the mix changes and the number of units stays the same, the cost of activities stays the same.', 'A thousand units in lots of 20 need fifty set-ups. In lots of 500 they need two.'),
  fact('Overheads that no product causes, such as the audit fee, can be left out of product cost under activity based costing.', 'Under activity based costing every overhead has to be charged to a product by some driver.', 'Spreading a cost that no product causes only blurs the picture.'),
  fact('The method suits banks, hospitals and transport as well as factories.', 'The method can be used only in factories, since services have no activities.', 'Services have much overhead and little material, and customers use them in very different ways.'),
  fact('A costing system can be right on the whole and still be too costly for what it tells.', 'The more pools a system has, the better it is for the firm.', 'Each further pool costs time and adds less than the one before it.'),
  fact('In a firm with a single product, all overhead belongs to it under either system.', 'In a firm with a single product, activity based costing gives a lower cost for the unit than one rate.', 'There is nothing to divide the cost between. The list of activities can still help to manage them.'),
  fact('Direct tracing comes first, and drivers are for the cost that cannot be traced.', 'Drivers should be used even for cost that can be traced to one product.', 'Tracing is always closer to the truth than a share.'),
];
const systems = factTemplate({ id: 'K21.true-old-and-new-system', conceptId: 'c6', difficulty: 'easy', about: 'one overhead rate and activity rates', facts: SYSTEMS, hints: ['Does the statement speak of dividing cost or of saving it?'] });

const CAPACITY: Fact[] = [
  fact('Doing an activity less often saves its fixed cost only when people or equipment are given up or used elsewhere.', 'Doing an activity less often saves its rate for each time that it is not done.', 'The rate shows what the work uses. The pay goes on until somebody acts.'),
  fact('An order that fits into free time at the set-up team adds only what each set-up uses up.', 'An order that fits into free time at the set-up team adds the full activity rate for each set-up.', 'The pay of the team is the same with and without the order.'),
  fact('If an order needs more of an activity than is free, the next step of capacity is part of its cost.', 'If an order needs more of an activity than is free, its cost is still the usual rate.', 'Overtime, a second team or another machine is paid for only because of the order.'),
  fact('Capacity that was bought at the request of one division can be shown in its report, used or not.', 'Unused capacity must always be spread over all divisions by the work they send.', 'Whoever asked for the room should see what it costs to leave it empty.'),
  fact('For a price that must hold for years, the full activity rate is a better guide than the cost that changes today.', 'For a price that must hold for years, the cost that changes today is the best guide.', 'Over years all capacity has to be paid for by somebody, and free time does not last.'),
  fact('Unused capacity may be wise if it is kept for a season or for growth that is really coming.', 'Unused capacity always shows a mistake in planning.', 'What matters is that it is seen, has a reason and has a date.'),
  fact('With rates on practical capacity, a fall in orders does not make the remaining products look dearer.', 'With rates on practical capacity, a fall in orders makes the remaining products look dearer.', 'The idle part is shown in a line of its own.'),
  fact('Unused capacity in one activity cannot simply help a bottleneck in another.', 'Unused capacity in one activity can always make up for a shortage in another.', 'A free inspector cannot set a press without the skill for it.'),
  fact('The rate for a set-up can be too low for an order placed when the team is full.', 'The rate for a set-up is never lower than what a further set-up costs the firm.', 'Overtime or a rushed outside team may cost more than the average.'),
  fact('Standard minutes for each kind of order show how much of a desk’s time is really used.', 'The number of orders alone shows how much of a desk’s time is really used.', 'An export order may take three times as long as one from the next town.'),
  fact('If saved hours are used to make goods that can be sold, their worth is what these goods earn.', 'If saved hours are used to make goods that can be sold, their worth is the pay for the hours.', 'The pay is the same as before. The gain is the extra contribution.'),
  fact('The sum of work done at the rate and unused capacity at the rate equals the fixed cost of the activity.', 'The sum of work done at the rate and unused capacity at the rate is more than the fixed cost of the activity.', 'The rate is the fixed cost divided by the practical capacity, and the two parts make up that capacity.'),
];
const capacity = statementsTemplate({ id: 'K21.three-statements-capacity', conceptId: 'c3', difficulty: 'complex', about: 'activities, their capacity and what really changes', facts: CAPACITY, hints: ['Take each statement by itself. Who is paid, and when does that change?'] });
const capacityTf = tfTemplate({ id: 'K21.tf-capacity', conceptId: 'c2', difficulty: 'medium', facts: CAPACITY, hints: ['Compare the firm with and without the work.'] });

const VALUE: Fact[] = [
  fact('Work without value has a cause, and removing the cause is better than doing the work faster.', 'Work without value should first of all be done faster.', 'A quick search for lost tools is still a search. If tools have a place, nobody has to look for them.'),
  fact('The cost of work without value is an invitation to act and not yet a saving in cash.', 'The cost of work without value is saved in cash as soon as the work stops.', 'People and space have to be used for something else, or given up.'),
  fact('An activity may be needed today and still add no value.', 'An activity that is needed today adds value.', 'As long as suppliers send faulty parts, they must be checked. The buyer gains nothing from it.'),
  fact('Doing less of one activity can raise the cost of another.', 'Doing less of one activity always lowers the total cost.', 'Fewer purchase orders mean larger lots and more stock.'),
  fact('To cut an activity by the same per cent in every department ignores what drives it.', 'To cut every activity by the same per cent is the core of activity based management.', 'Some work should end, some should stay, and some may even need more money.'),
  fact('One cause may set off work in several departments, and none of them sees the whole cost.', 'Each department sees the whole cost of the work that a mistake sets off.', 'A wrong drawing is paid for in design, in the works and at the order desk.'),
  fact('Measures of an activity should cover cost, time and quality together.', 'Measures of an activity should cover its cost only, to keep the team focused.', 'A set-up can be made cheap by leaving out the test piece, and the scrap comes later.'),
  fact('Checking goods adds no value if the work before it can be made safe.', 'Checking goods adds value, as it finds faults before the buyer does.', 'It is better than sending out faults, but the buyer pays for a sound article and not for the search.'),
  fact('Staff who do the work often know best why it is needless.', 'Only the accounts office can tell which work is needless.', 'The accounts office can price the work. Those who do it know where it comes from.'),
  fact('A good study says what will be done with the time that is won.', 'A good study ends when the needless work has been named.', 'Without a use for the time, the cost stays and only its label changes.'),
  fact('Staff who fear for their posts will not name work without value.', 'Staff will name work without value more readily if posts are at stake.', 'Firms that promise other work in place of dismissal learn more.'),
  fact('To lower the number of drivers and to lower the rate for each are two separate ways to save.', 'Only a lower rate for each driver can save money.', 'Fewer inspections and shorter inspections both use less of the inspectors’ time.'),
];
const value = statementsTemplate({ id: 'K21.three-statements-value', conceptId: 'c4', difficulty: 'complex', about: 'work that adds no value, and how to manage it', facts: VALUE, hints: ['Look for a case in which the statement fails.'] });
const valueFacts = factTemplate({ id: 'K21.true-managing-activities', conceptId: 'c5', difficulty: 'medium', about: 'the management of activities', facts: VALUE, hints: ['What is the cause, and what will be done with the time that is won?'] });

const LIMITS: Fact[] = [
  fact('The first step is to settle what is to be costed: products, services or customers.', 'The first step is to work out the cost driver rates.', 'Only when the cost objects are known can the activities that serve them be listed.'),
  fact('Support activities are led to the primary activities before products are charged.', 'Support activities are charged to products first, and the primary activities later.', 'Products do not use the personnel office. The activities do.'),
  fact('Direct costs are traced as far as this is worth the effort, before any pool is formed.', 'Direct costs are put into the pools, so that all cost passes through a driver.', 'What can be traced needs no driver.'),
  fact('The method helps most where many products differ in batch size, design and handling.', 'The method helps most where one product is made in large and steady numbers.', 'Where all units use the overheads alike, a simple rate gives the same cost.'),
  fact('A study that is made once grows stale as methods, products and prices change.', 'A study that is made once holds for as long as the products are sold.', 'New machines and new ways of ordering change both the activities and their rates.'),
  fact('The support of the top managers matters more for success than the finest software.', 'Good software makes the support of the top managers needless.', 'The figures ask departments to change, and that needs authority and time.'),
  fact('Legacy cost comes from inherited rules and habits, and most of it can be avoided.', 'Legacy cost is the normal cost of the work at normal capacity.', 'The normal cost at normal capacity is called intrinsic cost.'),
  fact('Activity costs can run beside the usual cost accounts and need not replace them.', 'Activity costs can be used only after the usual cost accounts have been given up.', 'Many firms keep them as a separate study for decisions.'),
  fact('Some costs of the firm as a whole have no sensible driver.', 'With enough effort a true driver can be found for every cost.', 'The pay of the board does not follow any count of work.'),
  fact('Activity costs are a good start for benchmarking, as the same activity can be compared between firms.', 'Activity costs cannot be compared with those of other firms, as products differ.', 'Products differ, but a set-up, an invoice or a delivery is found in most firms.'),
  fact('It is better to have a cost that is roughly right than one that is exact to the paisa on a wrong base.', 'A cost worked out to the paisa is closer to the truth than a rounded one.', 'Exact division does not mend a base that has nothing to do with the cause.'),
  fact('Workers may resist the study if they think that it is there to cut posts.', 'Workers have no reason to mind a study, as it deals with costs only.', 'The study asks what each of them does and for how long.'),
];
const limits = factTemplate({ id: 'K21.true-steps-gains-and-limits', conceptId: 'c7', difficulty: 'medium', about: 'bringing in activity based costing', facts: LIMITS, hints: ['Think of the order of the steps, and of what the figures can and cannot do.'] });

const SCENES: Scene[] = [
  {
    stem: 'A new activity study shows Product K, sold in small lots, with a loss of ₹ 40 a unit. The sales head wants to drop it at once. Contribution before activities is ₹ 90 a unit. The set-up team is paid by the month, and no other work waits for it. What is the soundest reply?',
    correct: 'Keep K for now, and try larger lots or a better price first',
    wrong: [
      err('Drop it, as each unit sold takes ₹ 40 from the profit of the firm', 'Took cost charged for cost that would end.', 'The pay of the team would go on without K.', true),
      err('Keep it for good, as the contribution is above zero in any case', 'Stopped at the short run.', 'When the team is needed for better work, or posts fall vacant, K has to be judged again.'),
      err('Throw the study away, as it contradicts the old statement', 'Rejected the news for being new.', 'The study rightly shows how much work K causes.'),
    ],
    why: 'The study shows what K uses. What would change this year is mainly its contribution of ₹ 90 a unit, which would be lost. But the loss is a signal: lots and prices should change.',
  },
  {
    stem: 'After a study, a works cut its inspections from 9,000 to 5,000 a year. The rate was ₹ 150. A year later the cost of the inspection department is the same. The director calls the study a failure. What went wrong?',
    correct: 'Nobody decided what the free inspectors should do, so their pay went on',
    wrong: [
      err('The rate of ₹ 150 was wrong, as the cost would have fallen otherwise', 'Expected the pay to follow the number of inspections.', 'The rate shows what an inspection uses. Pay falls only by a decision.', true),
      err('Inspections add value, so they should never have been cut', 'Judged the work by the result in the ledger.', 'The buyer gets nothing from an inspection that good work makes needless.'),
      err('The cost must have been booked in the wrong department', 'Looked for a slip in the books.', 'The same people were paid as before. The books are right.'),
    ],
    why: 'Fewer inspections turned used capacity into unused capacity. The gain comes when the inspectors move to other work or vacant posts.',
  },
  {
    stem: 'Two teams looked at 600 urgent orders a year. Team A found a way to handle each in 40 minutes and not 60. Team B found that 450 of them come from one buyer whose own planning is poor, and that the buyer would agree to order on Mondays. Which team should be backed first, if money is short?',
    correct: 'Team B, as it removes the cause of most urgent orders',
    wrong: [
      err('Team A, as its saving is certain on all 600 orders', 'Preferred quicker work to less work.', 'It saves 200 hours. Without 450 of the orders, 450 hours would be saved.', true),
      err('Neither, as urgent orders are a service that customers want', 'Took each request for a wish of value.', 'This buyer would be content with Mondays.'),
      err('Team A, as a firm should not ask buyers to change', 'Ruled out the best way by principle.', 'The buyer has agreed, and may even be glad.'),
    ],
    why: 'Going back to the cause removes 450 hours of work. Doing the needless work faster removes 200.',
  },
  {
    stem: 'A plant tells each department to cut its activity cost by 10%. The design office saves its share by leaving out trial pieces. Soon the works reports twice as many changes in the first weeks of new products. What does this show?',
    correct: 'Activities hang together: a saving in one can cause more work in the next',
    wrong: [
      err('The design office should have been asked to save 15%', 'Asked for more of the same.', 'The cut itself brought the extra work.', true),
      err('The works is less careful than before and should answer for the changes', 'Blamed the place where the cost shows.', 'The cause lies in the missing trial pieces.'),
      err('Trial pieces add no value, so leaving them out was right', 'Judged a step without looking at what it prevents.', 'They prevent changes that cost far more.'),
    ],
    why: 'An equal cut ignores what drives the work. Costs have to be followed across departments.',
  },
  {
    stem: 'A firm sets its set-up rate each quarter as cost ÷ set-ups done. In a weak quarter the rate rises from ₹ 2,000 to ₹ 3,200, and the bid for an old customer goes up. The customer leaves. What should be changed?',
    correct: 'The rate should rest on practical capacity, not on work done',
    wrong: [
      err('The rate should be set once a month, to be more up to date', 'Made the swing worse.', 'A month may be weaker still, and the rate would jump more often.', true),
      err('The profit in bids should be cut whenever the rate goes up', 'Hid one error behind another.', 'The set-up takes the same work as before. Its cost has not risen.'),
      err('Set-up cost should be left out of bids altogether', 'Threw the cost away.', 'The buyer causes the set-up and should pay for its real use.'),
    ],
    why: 'An empty team is no reason to charge more for a set-up. The idle part is shown apart. Rates on practical capacity stay the same when orders fall.',
  },
  {
    stem: 'The accountant of a firm with two products found after months of work that the old rate gave ₹ 412 and ₹ 388 a unit, and activity rates give ₹ 409 and ₹ 393. Prices are set by the market. The adviser suggests 60 more pools. What is the best answer?',
    correct: 'Stop here, as no decision hangs on so small a difference',
    wrong: [
      err('Go on, as more pools must bring a more exact cost', 'Took accuracy for an aim in itself.', 'A more exact figure is worth paying for only if somebody will decide otherwise because of it.', true),
      err('Go back to the old rate, as the study contains an error', 'Took a small difference for a mistake.', 'Both results can be right within their limits.'),
      err('Go on, but charge the adviser’s fee to the two products', 'Answered another question.', 'Who bears the fee does not make the work useful.'),
    ],
    why: 'The two products use overhead in much the same way. The value of a costing system lies in better decisions, and here none would change.',
  },
  {
    stem: 'A hotel finds that check-out takes 14 minutes a guest, and 9 of them are spent on looking for bills from the restaurant. It buys a faster printer for the desk. What would activity analysis have suggested?',
    correct: 'Book each restaurant bill to the room at once',
    wrong: [
      err('Hire a second clerk for the busy hours of the morning', 'Added people to needless work.', 'Then two people would look for bills.', true),
      err('Measure the check-out time of each clerk and pay a bonus', 'Measured before asking why.', 'The clerks are slow because the bills are missing.'),
      err('Charge guests for the minutes that they spend at the desk', 'Made the guest pay for a fault of the hotel.', 'The search gives the guest nothing.'),
    ],
    why: 'The 9 minutes add no value and come from the late bills. The printer makes only the useful part quicker.',
  },
  {
    stem: 'A supplier of school desks learns that delivery costs ₹ 700 a trip, and that it makes 1,000 trips. By joining orders it could do with 700. The lorry is hired by the trip, and two loaders are paid by the month. The trip rate holds ₹ 450 for the lorry. What will be saved at once?',
    correct: '₹ 1,35,000, as only the hire of the lorry ends with the trips',
    wrong: [
      err('₹ 2,10,000, as 300 trips fewer cost ₹ 700 each', 'Counted the loaders’ pay as saved.', 'They are paid by the month until their time is used otherwise.', true),
      err('Nothing, as activity costs are always fixed', 'Took all activity cost for fixed.', 'The lorry is hired trip by trip.'),
      err('₹ 75,000, the share of the loaders in 300 trips', 'Counted just the part that goes on.', 'The loaders’ ₹ 250 a trip is what will not be saved at once.'),
    ],
    why: '300 × ₹ 450 = ₹ 1,35,000. The other ₹ 75,000 becomes free time of the loaders.',
  },
  {
    stem: 'The new activity rates of a plant are used by the sales office for prices. The works still gets its old report by departments, and foremen are praised for busy machines. After a year nothing has changed in the works. What is the most likely reason?',
    correct: 'Foremen are still praised for busy machines, so they have no reason to act',
    wrong: [
      err('Foremen cannot understand activity costs and need figures of a simpler kind', 'Blamed the people.', 'They follow the measure by which they are praised.', true),
      err('The rates are too exact for a works and should be rounded', 'Looked at the form of the figures.', 'Rounding does not change what is rewarded.'),
      err('Activity costs are of use only for prices, not in a works', 'Took one use for the only one.', 'The works is where most activities can be changed.'),
    ],
    why: 'Activity based management joins costs with measures of performance. Busy machines and small lots do not go together.',
  },
  {
    stem: 'A shipyard finds that a quarter of the cost of each boat comes from forms and tests that a former large customer once asked for. Nobody asks for them now, and no rule requires them. How should this cost be treated?',
    correct: 'As legacy cost, to be ended while the staff get other work',
    wrong: [
      err('As normal cost, since every boat has always carried it', 'Took habit for need.', 'What was always done may have lost its reason.', true),
      err('As cost of quality, since more tests make better boats', 'Kept work for its good name.', 'Nobody uses the results, so they do not make a boat better.'),
      err('As unused capacity, since the staff could do other things', 'Mixed up two ideas.', 'The staff are busy, but with work that adds no value.'),
    ],
    why: 'Cost that comes from old habits and rules, and adds nothing to the product, is legacy cost. It can be avoided.',
  },
  {
    stem: 'A cost study of a printing works charges the pay of the finance director to books and leaflets by the number of set-ups, “so that nothing is left over”. The leaflets now show a loss. What is wrong?',
    correct: 'No product causes this pay, so it should be kept apart',
    wrong: [
      err('It should be shared by machine hours, which are fairer to leaflets', 'Exchanged one arbitrary base for another.', 'Neither set-ups nor hours cause the pay of the director.', true),
      err('Nothing, as each cost has to be carried by some product', 'Took full cost for the aim of the study.', 'The products together must earn it, but none of them causes it.'),
      err('It should be charged to the product with the higher price', 'Charged by what the product can bear.', 'That tells nothing about the work behind the product.'),
    ],
    why: 'A cost that serves the firm as a whole is shown apart. A driver without a cause gives a wrong signal, here against the leaflets.',
  },
  {
    stem: 'A maker of lamps is asked for 20 designs in place of 5 by its sales office, “at the same total number, so cost will not change”. Which reply uses activity costs best?',
    correct: 'Ask what extra price they bring, as more designs mean more set-ups',
    wrong: [
      err('Agree, as overhead per unit depends on the total number of lamps', 'Followed the old rate.', 'Much overhead follows batches and designs, not units.', true),
      err('Refuse, as each new design always costs more than it earns', 'Made a rule without figures.', 'Buyers may pay well for choice. That has to be worked out.'),
      err('Agree, if the material of all designs costs the same', 'Looked at direct cost only.', 'The cost of variety lies in the activities.'),
    ],
    why: 'Variety is a cost driver. It can be worth its cost, but only if somebody compares the two.',
  },
];
const scenes = sceneTemplate({ id: 'K21.advice-after-a-study', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['What does the study show, and what would really change?'] });

export const wordTemplates: Template[] = [...[whichAnalysis, terms, systems, worthHaving, limits, valueFacts, scenes, capacity, value].map(twoMarks), twoMarks(capacityTf)];
