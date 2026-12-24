/** K23 word templates: what just in time needs (c1), its yearly gain (c2), suppliers (c3), making to demand (c5), measures (c6) and how they mislead (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K22.shared';

type Measure = 'time' | 'wish' | 'missed' | 'answer';
const measures = classifyTemplate<Measure>({
  id: 'K23.what-a-measure-tells',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    time: { label: 'How long an order takes', means: 'It covers the time from the order to the goods in the customer’s hands, or a part of it.' },
    wish: { label: 'What the customer really wants', means: 'It asks which service is worth its cost, before the firm pays for it.' },
    missed: { label: 'What was missed, and by how much', means: 'It counts promises that were not kept, and how far off they were.' },
    answer: { label: 'How the firm deals with a failure', means: 'It begins after something went wrong and follows what is done about it.' },
  },
  ask: 'What does this figure mainly tell the firm?',
  hints: ['Is it about time, about a wish, about a broken promise, or about what came after it?'],
  items: [
    item('Average hours between taking an order and handing over the goods', 'time', 'missed', 'This is the lead time of an order.'),
    item('Days that a finished order lies in the yard before the lorry leaves', 'time', 'answer', 'It is a part of the lead time, and one in which nothing is done.'),
    item('Hours of work on an order as a percentage of its whole time in the works', 'time', 'wish', 'The rest is waiting, moving and inspecting.'),
    item('Share of buyers who say that delivery on the same day matters to them', 'wish', 'time', 'If few care, the firm can save this cost.'),
    item('Hour of the day at which each buyer would like to receive the goods', 'wish', 'time', 'The firm asks before it plans its tours.'),
    item('Orders for which the buyer paid more to have the goods sooner', 'wish', 'missed', 'Those who pay for speed show that they need it.'),
    item('Deliveries that came later than promised, grouped into minutes, hours and days', 'missed', 'time', 'It shows how often and how far the promise was broken.'),
    item('Share of orders in which every line was complete', 'missed', 'answer', 'An order with a missing line is not delivered in full.'),
    item('Number of line stops because a part had not arrived', 'missed', 'answer', 'Each stop is a delivery that failed the works.'),
    item('Minutes until a customer is told that the lorry will be late', 'answer', 'time', 'The delay has happened. What counts now is the warning.'),
    item('Share of late deliveries for which a cause was found and removed', 'answer', 'missed', 'It shows whether the firm learns from its failures.'),
    item('Days until a missing part of an order has been sent on', 'answer', 'missed', 'It begins with the failure and ends when the harm is repaired.'),
  ],
});

type Plan = 'daily' | 'buffer' | 'stock' | 'single';
const parts = classifyTemplate<Plan>({
  id: 'K23.how-to-buy-each-part',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    daily: { label: 'Have it brought each day, with no spare stock', means: 'This suits parts of high value or size, used evenly, from a near and reliable source.' },
    buffer: { label: 'Have it brought each day, with a small buffer', means: 'This suits parts that are costly to store but would be sorely missed when a delivery fails.' },
    stock: { label: 'Order seldom and keep a good stock', means: 'This suits parts that cost little to keep, or that cannot be had quickly.' },
    single: { label: 'Buy it only after a customer has ordered', means: 'This suits dear parts that are used seldom, and for single orders.' },
  },
  ask: 'Which way of buying fits this part best?',
  hints: ['What does it cost to keep the part, and what happens if a delivery does not come?'],
  items: [
    item('Large car seats, used at an even pace, from a plant next door that has never been late', 'daily', 'stock', 'Seats fill a store quickly, and nothing speaks for a reserve.'),
    item('Empty boxes for fridges, 400 a day, made across the road by a firm with a perfect record', 'daily', 'stock', 'Boxes are cheap but take much room.'),
    item('Fresh cream for a sweet maker, from a dairy in the same street that has two vans', 'daily', 'stock', 'Cream does not keep, and the source is safe.'),
    item('Costly motors, 30 a day, from a sound maker in town that has a second plant in case of trouble', 'daily', 'stock', 'Money tied up in motors is large, and a failure is most unlikely.'),
    item('Costly screens from a good maker whose road is closed by floods on a few days a year; a stop costs lakhs', 'buffer', 'daily', 'A small reserve covers the closed days and costs little against a stop.'),
    item('Heavy gear boxes from a works that is a day late about once a month; no other source exists', 'buffer', 'daily', 'One day of reserve covers the usual delay.'),
    item('Dear controls from a reliable firm, but customs hold a van back for a day now and then', 'buffer', 'stock', 'The delay is short and known, so a small reserve is enough.'),
    item('Costly glass panes that arrive each day, though every tenth load has some broken panes', 'buffer', 'daily', 'A few spare panes replace the broken ones until the cause is removed.'),
    item('Screws and washers that cost ₹ 900 a month in all, and stop every line if they run out', 'stock', 'daily', 'To keep them costs next to nothing, and each order costs more than the goods.'),
    item('A small seal from overseas that takes nine weeks by sea and costs ₹ 2', 'stock', 'buffer', 'It is cheap to keep and cannot be had quickly.'),
    item('Herbs that are picked once a year, dried, and keep for three years', 'stock', 'daily', 'They can be bought only at harvest time.'),
    item('A gold-plated tap that one hotel in three years has asked for', 'single', 'buffer', 'A part that may never be used again should not lie in the store.'),
    item('Marble tops cut to the kitchen of each buyer, who waits gladly for three weeks', 'single', 'daily', 'Each piece fits one order only, and there is time to get it.'),
    item('A costly lens for a special camera, sold twice a year, that comes within five days', 'single', 'stock', 'It is dear, seldom used and quickly had. The buyer’s order can come first.'),
    item('Labels and staples from a trader who charges ₹ 600 for each trip', 'stock', 'daily', 'Their value is small beside the cost of a trip.'),
  ],
});

const terms = matchTemplate({
  id: 'K23.match-the-term',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Just in time purchasing', 'Goods arrive when they are needed, in the number needed'],
    ['Demand-pull', 'An actual order gives the signal to make a product'],
    ['Kanban', 'A visible sign that a part must be made or brought again'],
    ['EDI', 'Data on orders pass between the computers of two firms'],
    ['Lead time', 'Time from taking an order to handing over the goods'],
    ['On time in full', 'Share of orders that came as promised with nothing missing'],
    ['Buffer', 'A small stock kept on purpose against a delay'],
    ['Stock-out', 'A part is missing when the work needs it'],
    ['Stock turnover', 'Yearly use divided by average stock'],
    ['Set-up time', 'Time needed to change a machine from one product to the next'],
    ['Standing contract', 'Price and quality agreed for a year, and dates called off later'],
    ['Right first time', 'Work is done without faults, so that nothing is made again'],
  ],
  hints: ['Look for the word in the meaning that fits only one term.'],
});

const NEEDS: Fact[] = [
  fact('Just in time aims at goods that arrive when they are needed and not before.', 'Just in time aims at goods that arrive as early as possible, so that nothing can run out.', 'Goods that come early have to be stored, moved and paid for.'),
  fact('Small lots pay only when set-ups and orders have become quick and cheap.', 'Small lots pay in every works, whatever a set-up costs.', 'With long set-ups, small lots eat up the hours of the machines.'),
  fact('Without stock, a fault in one part stops the next step at once.', 'Without stock, a fault in one part has no effect on the next step.', 'There is no other part to take. So work has to be right the first time.'),
  fact('Machines have to be cared for before they fail, as there is no stock to live on.', 'Machines need less care under just in time, as they run less often.', 'A stop is passed on to the next step within minutes.'),
  fact('Low stocks bring hidden problems to light.', 'Low stocks hide the problems of the works.', 'A pile of parts covers slow machines and late suppliers. Without it they are seen.'),
  fact('The change takes time and has to be supported by the management.', 'The change can be made overnight by an order to the store.', 'Layout, habits and contracts have to change, and people need to be trained.'),
  fact('Transaction costs may rise, as goods are ordered and brought more often.', 'Transaction costs always fall, as each delivery is smaller.', 'Each delivery causes some work, whatever its size. Standing contracts and data links keep this low.'),
  fact('A sudden large order is hard to meet for a firm without finished goods in stock.', 'A sudden large order is easy to meet for a firm without finished goods in stock.', 'Nothing lies ready. The firm needs spare hours or a longer date.'),
  fact('Goods that go out of fashion or spoil are a good reason to hold little stock.', 'Goods that go out of fashion or spoil should be held in large stocks.', 'What is not in the store cannot lose its value there.'),
  fact('The workplaces along a line should have about the same capacity.', 'The workplaces along a line should differ widely in capacity.', 'Otherwise stock piles up in front of the slowest place.'),
  fact('Close and lasting ties with a few suppliers fit just in time.', 'A new supplier for every order fits just in time.', 'Both sides invest in dates, quality and shared data. This needs time and trust.'),
  fact('Frequent small loads may use more fuel, unless tours are shared.', 'Frequent small loads always use less fuel than one large load.', 'More trips mean more kilometres. Shared tours can keep this down.'),
];
const needs = factTemplate({ id: 'K23.true-what-it-needs', conceptId: 'c1', difficulty: 'easy', about: 'just in time and what it needs', facts: NEEDS, hints: ['Think of a works in which nothing lies ready.'] });

const GAIN: Fact[] = [
  fact('Money set free from stock is not a yearly gain. Only the interest on it is.', 'Money set free from stock is a gain of the same amount in every year.', 'The stock is sold or used up once. After that, the firm saves what the money costs.'),
  fact('Storekeepers are a saving only if their pay ends or they fill a post that is vacant.', 'Storekeepers are a saving as soon as they have less to do.', 'Free hours cost as much as busy ones.'),
  fact('Rent for a store is saved only if the lease can be ended or the space be let.', 'Rent for a store is saved as soon as the store is empty.', 'An empty store under a lease costs the same as a full one.'),
  fact('If depreciation is charged and interest is taken on the full price of a machine, the plan is judged with care.', 'If interest is taken on the full price of a machine, its depreciation must be added to the savings.', 'Both are costs of the new machine. Neither is a saving.'),
  fact('The expected cost of missing parts belongs into the comparison, though nobody can foresee each case.', 'The expected cost of missing parts should be left out, since nobody can foresee each case.', 'Leaving it out would mean to expect none at all.'),
  fact('Interest is saved on the fall in average stock, not on the stock that is left.', 'Interest is saved on the stock that is left after the change.', 'Money still lies in the remaining stock.'),
  fact('A lower price for large lots is lost if the firm buys in small lots without a yearly contract.', 'A lower price for large lots stays the same if the firm buys in small lots without a yearly contract.', 'The discount was given for the size of a lot. It has to be agreed anew, for the year.'),
  fact('Goods that would have spoilt in the store are a saving of just in time.', 'Goods that would have spoilt in the store have no place in the comparison.', 'Fewer goods in the store means that fewer of them spoil.'),
  fact('A plan can be right in part: just in time for some materials and stock for others.', 'A plan has to be the same for all materials, or its gain cannot be worked out.', 'Each group of materials has its own savings and risks.'),
  fact('The cost of a delivery decides how small the lots should be.', 'The cost of a delivery has no influence on how small the lots should be.', 'If each delivery is dear, very small lots cost more than they save.'),
  fact('In the first year profit may fall because less overhead is held in stock, though cash improves.', 'In the first year profit must rise by all the money that was set free from stock.', 'When stock falls, fixed overhead of earlier periods is charged now under absorption costing.'),
  fact('A loss of pay for a transferred storekeeper is a point for the staff, even if the firm gains.', 'A loss of pay for a transferred storekeeper is a saving that concerns nobody.', 'People who lose by a change will hardly support it. This should be discussed first.'),
];
const gains = statementsTemplate({ id: 'K23.three-statements-yearly-gain', conceptId: 'c2', difficulty: 'complex', about: 'what a firm gains by just in time', facts: GAIN, hints: ['What is paid less in each year because of the change?'] });

const DEMAND: Fact[] = [
  fact('Making to demand avoids goods that nobody orders.', 'Making to demand leaves more unsold goods than making for stock.', 'An order comes first, and the goods follow.'),
  fact('Level output through the year needs stock before a busy season.', 'Level output through the year needs no stock, even with a busy season.', 'Goods made in quiet months wait for the busy ones.'),
  fact('Making to demand in a busy season may need overtime or people from outside.', 'Making to demand in a busy season needs no more than the usual hours.', 'What was not made before must be made now.'),
  fact('Whether to store or to work overtime depends on months of storage × cost, against the overtime.', 'Whether to store or to work overtime depends only on the pay for overtime.', 'Goods made just one month early may be cheaper than overtime, and goods made four months early dearer.'),
  fact('Goods made ahead should be made as late as capacity allows.', 'Goods made ahead should be made as early as possible.', 'Each month in the store costs money.'),
  fact('A forecast may be wrong, so goods made ahead carry a risk that overtime does not.', 'Goods made ahead carry no risk, as they are sure to be sold later.', 'If the season is weak, the goods stay in the store.'),
  fact('Idle hours in a quiet month are no reason to make goods that nobody will buy.', 'Idle hours in a quiet month should always be filled with goods for the stock.', 'The pay is due in any case. The material would be spent in addition.'),
  fact('In quiet months, people can be trained and machines cared for.', 'In quiet months, people without orders have to make goods for stock to be of use.', 'This prepares the busy months and does not fill the store.'),
  fact('An even flow of orders makes just in time easier.', 'Orders that jump from day to day make just in time easier.', 'Each jump would have to be met by all suppliers on the same day.'),
  fact('Customers may accept another date for a lower price, and this smooths the season.', 'Customers never accept another date, whatever the price.', 'Prices can move a part of the orders into quiet months.'),
  fact('A unit held in stock costs more than interest: also space, insurance, damage and age.', 'A unit held in stock costs nothing but interest.', 'All of these follow the number of goods and the time in the store.'),
  fact('If a competitor delivers tomorrow and the firm needs three weeks, some stock may be worth its cost.', 'If a competitor delivers tomorrow, stock can never be worth its cost.', 'The contribution of orders that would be lost stands against the cost of the stock.'),
];
const demand = factTemplate({ id: 'K23.true-making-to-demand', conceptId: 'c5', difficulty: 'medium', about: 'making to demand or for stock', facts: DEMAND, hints: ['What costs money: waiting goods, or hours at a higher rate?'] });

const MEASURE: Fact[] = [
  fact('A missed delivery should be recorded with the length of the delay.', 'A missed delivery should be recorded with a plain yes or no.', 'Fifteen minutes and three days differ widely in cost.'),
  fact('An order that comes on time with one part missing is not on time in full.', 'An order that comes on time with one part missing counts as on time in full.', 'Both conditions must be met.'),
  fact('It is worth asking why a delivery went well, not only why one failed.', 'It is of no use to ask why a delivery went well.', 'What works on one route can be copied on another.'),
  fact('The time that matters to the customer starts with the order, not with the first machine.', 'The time that matters to the customer starts with the first machine.', 'Days on a desk are days of waiting too.'),
  fact('Before a firm pays for a faster service, it should ask whether customers want it.', 'A faster service is always worth its cost, as speed cannot do harm.', 'A service that nobody asked for costs money and brings none.'),
  fact('Agreed levels for deliveries on time and in full give a base for a talk with the supplier.', 'Agreed levels for deliveries on time and in full make talks with the supplier needless.', 'Actual figures are set against the agreed ones, and the gap is discussed.'),
  fact('Data from both firms in one place show trends in late deliveries.', 'Data from the supplier alone show all that the buyer needs to know.', 'Each side sees only a part of the way.'),
  fact('An average lead time can hide a few very late orders.', 'An average lead time shows each very late order.', 'Nine orders in one day and one in eleven days give an average of two.'),
  fact('How fast a firm tells the customer about a delay is a measure of its service.', 'How fast a firm tells the customer about a delay has nothing to do with its service.', 'A customer who is warned can plan anew.'),
  fact('Fewer parts in the works mean a shorter time on the way, if output stays the same.', 'Fewer parts in the works mean a longer time on the way, if output stays the same.', 'A part waits for all those in front of it.'),
  fact('Stock turnover rises if the same yearly use is served from a smaller stock.', 'Stock turnover falls if the same yearly use is served from a smaller stock.', 'It is the yearly use divided by the average stock.'),
  fact('Prices alone cannot judge a supplier who delivers to the line.', 'The price is all that is needed to judge a supplier who delivers to the line.', 'Faults and delays can cost more than a low price saves.'),
];
const measureTf = tfTemplate({ id: 'K23.tf-measures-of-delivery', conceptId: 'c6', difficulty: 'medium', facts: MEASURE, hints: ['What does the customer, or the next step, notice?'] });

const MISLEAD: Fact[] = [
  fact('A buyer who is paid for low prices will order large lots, and so works against just in time.', 'A buyer who is paid for low prices will help just in time.', 'Low prices come with large lots, and these fill the store.'),
  fact('A department that is praised for busy machines makes goods for the store.', 'A department that is praised for busy machines makes only what is ordered.', 'Machines can always be kept busy with goods that nobody needs yet.'),
  fact('Moving the stock to the supplier’s yard does not take its cost out of the chain.', 'Moving the stock to the supplier’s yard takes its cost out of the chain.', 'The supplier has to earn it, and will ask for it in the price sooner or later.'),
  fact('A firm can improve its share of orders on time by promising later dates.', 'A better share of orders on time always means a faster service.', 'So the promised date should be watched together with the share.'),
  fact('Late orders that are taken out of the count make the figure better and the service no better.', 'Late orders should be taken out of the count when the customer was told in time.', 'The customer still did not get the goods on the day agreed at first.'),
  fact('Stock counted only at the end of March can hide large stocks during the year.', 'Stock counted only at the end of March shows what the firm holds during the year.', 'A single day can be made to look good. An average cannot so easily.'),
  fact('A store that is judged by its cost for each item handled gains by handling more items.', 'A store that is judged by its cost for each item handled gains by handling fewer items.', 'The fixed cost is spread over more items, even if nobody needs the moves.'),
  fact('Fewer inspectors are a success only if the faults did not simply move to the customer.', 'Fewer inspectors are a success in every case, as inspecting adds no value.', 'First the cause of the faults has to go, and then the inspection.'),
  fact('A fine for each late lorry may lead the supplier to send lorries that are half full.', 'A fine for each late lorry ensures that lorries are on time and full.', 'People act on what is measured. So “in full” has to be measured too.'),
  fact('Measures for the whole flow are better than one measure for each department.', 'One measure for each department is better than measures for the whole flow.', 'Each department can look good while orders wait between them.'),
  fact('When stock is brought down step by step, the firm can solve one problem at a time.', 'Stock should be brought down to nothing in one day, so that all problems show at once.', 'Too many problems at once stop the works.'),
  fact('A rise in line stops in the first weeks can be a sign that problems are now seen.', 'A rise in line stops in the first weeks proves that the plan was wrong.', 'The stock no longer covers them. What counts is whether they are solved.'),
];
const mislead = statementsTemplate({ id: 'K23.three-statements-misleading', conceptId: 'c7', difficulty: 'complex', about: 'measures in a firm that turns to just in time', facts: MISLEAD, hints: ['What would you do if you were paid by this measure?'] });

const SCENES: Scene[] = [
  {
    stem: 'A bakery pays ₹ 3,00,000 a year for night drivers, so that every order of the afternoon is brought before midnight. In a survey 94 of 100 shops say that seven in the morning is early enough. Tours at dawn could be done by the present day drivers. What should the bakery do?',
    correct: 'Deliver at dawn, and offer the other six shops a night delivery at a price',
    wrong: [
      err('Go on as before, since fast delivery is what makes a firm better than its rivals', 'Paid for speed that hardly anybody wants.', 'Only 6 of 100 shops have a use for it.', true),
      err('Deliver at dawn to all shops and tell the six that nothing else is possible', 'Gave up customers without asking what the service is worth to them.', 'Some may pay for it.'),
      err('Measure how many night deliveries are late, and train the night drivers', 'Improved a service that is not needed.', 'First ask what the customer wants, then measure how well it is done.'),
    ],
    why: 'The first question is what the customer wants. A service that is not wanted costs ₹ 3,00,000 and is worth nothing to most.',
  },
  {
    stem: 'A maker of coolers has asked its suppliers to keep the stock of parts in their own yards and to bring them daily. Its own stock fell by ₹ 40,00,000. One year later all suppliers ask for higher prices, by ₹ 6,00,000 a year in all. Capital costs the maker 10% and the suppliers 14%. Why did the plan disappoint?',
    correct: 'The stock was moved and not removed, and it now lies with those who pay more for money',
    wrong: [
      err('The suppliers are greedy, and new ones with the old prices have to be found at once', 'Blamed people for a cost that is real.', 'The stock costs the suppliers 14% of ₹ 40,00,000, or ₹ 5,60,000.', true),
      err('The stock of the maker should have been cut to nothing at all in one step', 'Asked for more of the same.', 'More stock in the yards of the suppliers would cost still more.'),
      err('The capital cost of 10% was too low, and with 14% the plan would have been a success', 'Changed the figure and not the plan.', 'The maker really pays 10%.'),
    ],
    why: 'The maker saves ₹ 4,00,000 and pays ₹ 6,00,000. Only smaller lots at the suppliers would take the stock out of the chain.',
  },
  {
    stem: 'A works reports that 98% of its orders were sent on time, up from 90%. In the same year the average date promised to customers moved from 10 days to 24 days after the order. Two large buyers have left. How should the figure be read?',
    correct: 'The promise became easier to keep, so the share says little about the service',
    wrong: [
      err('The works has improved, and the two buyers left for some other reason', 'Trusted a single figure.', 'Customers now wait 14 days longer.', true),
      err('The share is wrong, as it should have been worked out from the number of units', 'Looked for a fault in the sum.', 'The share may be right. It measures the wrong thing.'),
      err('The works should aim at 100%, since the last two percent cost the two buyers', 'Asked for more of the same measure.', 'With still later dates, 100% is easy to reach.'),
    ],
    why: 'A share of orders on time means something only beside the time that was promised. The customer feels 24 days, not 98%.',
  },
  {
    stem: 'A firm wants daily deliveries from one supplier of castings. The supplier has set-ups of six hours and makes a month’s need in one lot. The firm’s buyer says: “This is the supplier’s problem.” What is the best next step?',
    correct: 'Help the supplier to shorten its set-ups, and share the gain in a contract for some years',
    wrong: [
      err('Insist on daily deliveries, as the contract is worth much to the supplier', 'Moved the stock to the supplier.', 'It would make a month’s need as before and store it. The price would follow.', true),
      err('Leave this supplier and look for one that promises daily deliveries', 'Took a promise for a solution.', 'Without short set-ups any supplier would deliver from a store.'),
      err('Give up daily deliveries, as castings can never be made in small lots', 'Took today’s set-up time as given.', 'Set-ups can often be cut to a small part of their time.'),
    ],
    why: 'Small deliveries become cheap only when small lots are cheap to make. A long contract gives the supplier a reason to work on that.',
  },
  {
    stem: 'In a works, stock between two machines was cut from 200 parts to 40. In the first month the line stopped nine times, always because one press broke down. The foreman wants the 200 parts back. What do you advise?',
    correct: 'Repair the cause at the press, and keep a slightly larger buffer there until then',
    wrong: [
      err('Bring the 200 parts back for good, as nine stops a month are too many', 'Covered the problem again.', 'The press would go on breaking down, and nobody would see it.', true),
      err('Keep the 40 parts and accept nine stops a month as the price of just in time', 'Took the stops as a law.', 'All nine have one cause that can be removed.'),
      err('Cut the stock to nothing, so that the foreman has to act more quickly', 'Raised the pressure before the cause was gone.', 'The line would stop still more often.'),
    ],
    why: 'The stock had hidden a weak press. Now that it is seen, care and repair can end the stops. A small buffer bridges the time.',
  },
  {
    stem: 'A supplier was “missed” on 2% of its deliveries last year, and another on 5%. The 2% were lorries that came two or three days late and stopped the line. The 5% came up to 20 minutes late, and nobody noticed. The prices are equal. Which supplier is better for the line?',
    correct: 'The one with 5%, as its delays did no harm',
    wrong: [
      err('The one with 2%, as it missed fewer deliveries', 'Counted the cases and not their length.', 'Each of the 2% stopped the line for days.', true),
      err('Both are equally good, as their prices are the same', 'Looked at the price only.', 'The stops of the line cost money as well.'),
      err('Neither, as only a supplier without a single miss can be used', 'Asked for a record that hardly any firm has.', 'Delays of 20 minutes can be planned for.'),
    ],
    why: 'Ask by how much a delivery was missed. A few long delays cost far more than many short ones.',
  },
  {
    stem: 'After the turn to just in time, two storekeepers of a firm have no work left. The firm saves ₹ 9,00,000 a year without them. The other staff now fear for their own posts, and hardly anybody reports ideas any more. There are vacant posts in the packing hall, for which the firm is about to hire at the same pay. What is best?',
    correct: 'Offer the two the vacant posts, and say that no one will lose a job through an idea',
    wrong: [
      err('Dismiss the two at once, so that the saving does not come late', 'Saw the pay and not the effect on all others.', 'The firm would hire two people from outside at the same pay, and ideas would dry up.', true),
      err('Keep both in the store without work, so that the staff calm down', 'Gave up the saving without need.', 'There is useful work for them in the packing hall.'),
      err('Go back to large stocks, so that the store has work again', 'Made work for its own sake.', 'The stock would cost the firm far more than two posts.'),
    ],
    why: 'Two hirings are saved, so the firm has the same gain. The two keep their income, and the staff go on helping with ideas.',
  },
  {
    stem: 'A maker of umbrellas sells 80% of its output in three rainy months. Its new head wants pure just in time: nothing is made before it is ordered. Overtime and hired presses would cost ₹ 14,00,000 more a year. To make ahead and store costs ₹ 5,00,000. The buyers will not order earlier. What do you advise?',
    correct: 'Make plain models ahead for the season, and to order only those that depend on fashion',
    wrong: [
      err('Follow the new head, as stock is waste in every case', 'Took a rule for a reason.', 'To avoid ₹ 5,00,000 of storage, the firm would pay ₹ 14,00,000.', true),
      err('Make all models ahead in the quiet months, as this is cheaper', 'Forgot that some models may not be wanted.', 'Fashion can change before the rain comes.'),
      err('Make the same number each month and turn late orders away', 'Gave up sales in the best months.', 'The contribution would be lost.'),
    ],
    why: 'Storing costs less than overtime here. The risk of unsold goods is small for plain models and large for those of fashion.',
  },
  {
    stem: 'The purchase office is judged by the price it pays. It has changed to a cheaper supplier with one load a month. The store is full, a third of it had to be rented for this, and the works finds more faults. The office met its goal. What should be changed first?',
    correct: 'The measure: price, rent, stock, faults and delays together, for each supplier',
    wrong: [
      err('The head of the office, who did not think of the firm as a whole', 'Changed the person and left the measure.', 'The next head would be led to the same choice.', true),
      err('The store, which should be made larger so that no rent has to be paid', 'Made room for the wrong stock.', 'The large loads are the cause.'),
      err('The works, which should accept more faults for the lower price', 'Moved the cost to the customer.', 'Faults have to be paid for in the end.'),
    ],
    why: 'The office did what it was paid for. A measure that holds the full cost of buying leads to another choice.',
  },
  {
    stem: 'A firm ordered its cartons just in time from a single mill. The mill burnt down, and the firm lost ₹ 20,00,000 of contribution in two weeks. A second mill nearby would take a fifth of the orders at ₹ 40,000 more a year, and could deliver all within a day if the first one failed. What do you advise?',
    correct: 'Give the second mill a fifth of the orders, and keep just in time',
    wrong: [
      err('Go back to a stock for two weeks, whatever it costs to store the cartons', 'Chose the dearest kind of safety without a look at others.', 'Cartons need much space, and the second mill can deliver within a day.', true),
      err('Change nothing, as a fire is not likely to happen a second time', 'Took a rare event for an impossible one.', 'Strikes, floods and broken machines can stop a mill as well.'),
      err('Give all orders to the second mill, since the first one has failed', 'Moved the risk to another single source.', 'Then the firm would depend on one mill again.'),
    ],
    why: '₹ 40,000 a year is a small price against ₹ 20,00,000. Two sources and shared data make short stocks safe.',
  },
  {
    stem: 'A dispatch team has to send 95% of the orders on time. On the last days of each month it therefore works on easy orders and lets those that are already late lie. Some customers wait for six weeks. What would help most?',
    correct: 'Report also the age of the oldest open orders and the days by which each is late',
    wrong: [
      err('Raise the goal from 95% to 98%, so that fewer orders are late', 'Tightened the measure that caused the harm.', 'Still more care would go to orders that can be sent on time.', true),
      err('End the goal, as people should work without any measure', 'Threw out the use with the harm.', 'Without figures nobody would see the late orders either.'),
      err('Pay a bonus for each order sent, so that more are sent in all', 'Rewarded easy orders again.', 'The hard and late ones would go on lying.'),
    ],
    why: 'Once an order is late, it no longer counts for the share, so nobody hurries. The length of the delay brings it back into sight.',
  },
  {
    stem: 'A firm compares its stock on 31 March with that of the year before: it has fallen by 60%. The interest it paid during the year has hardly changed. In March the works had stopped all purchases, and in April three times the usual goods arrived. What does this show?',
    correct: 'The stock was low on one day only, so the average of the year has to be measured',
    wrong: [
      err('Just in time has worked, and the interest will follow in the next year', 'Believed the figure of one day.', 'In April the store was full again.', true),
      err('The interest must be wrong, as it has to fall with the stock', 'Doubted the figure that was right.', 'Interest follows the stock of all days.'),
      err('The purchases of April were too low, and the works will run out of goods', 'Read the figures the wrong way round.', 'Three times the usual goods came.'),
    ],
    why: 'A stop of purchases in March makes the balance sheet look better and brings a rush in April. Weekly averages show the truth.',
  },
];
const scenes = sceneTemplate({ id: 'K23.advice-on-measures-and-change', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['What is the cause, and what does the proposal leave as it is?'] });

export const wordTemplates: Template[] = [
  ...[measures, terms, needs, parts, demand, gains, mislead, scenes].map(twoMarks),
  twoMarks(measureTf),
];
