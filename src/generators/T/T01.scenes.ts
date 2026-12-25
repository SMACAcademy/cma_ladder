/** T01 scenes: judging a system by its feedback, running a service, balancing the two aims, and taking up modern approaches with sense. */
import type { Template } from '../api';
import { err, sceneTemplate, type Scene } from '../C/costing.shared';

const AIMS: Scene[] = [
  {
    stem: 'A bank branch has six counters. All are busy only from 11 to 1. The manager wants short queues and low staff cost at the same time. Which step serves both aims best?',
    correct: 'Part-time staff for the two busy hours',
    wrong: [err('Six full-time clerks, so that nobody waits', 'Looked at the queue only.', 'Most of the clerks would be idle outside the two hours.', true), err('Two clerks all day, so that nobody is idle', 'Looked at the use of staff only.', 'Customers would wait for a long time around noon.'), err('Closing the branch from 11 to 1 each day', 'Did away with the customers.', 'They come at this time because it suits them.')],
    why: 'If capacity follows demand hour by hour, queues stay short and few hours are idle. Few steps help both aims, so they are worth looking for.',
  },
  {
    stem: 'A maker of drugs for heart attacks runs at 98% of its capacity. The board is proud. A hospital has twice waited for a delivery. What should be said?',
    correct: 'The use of capacity is too high for a drug that saves lives',
    wrong: [err('98% is excellent, and hospitals should order earlier', 'Judged by one aim only.', 'Heart attacks cannot be planned.', true), err('The hospital should be given a discount for its patience', 'Put money in place of the drug.', 'The patient needs the drug, and not a lower bill.'), err('Capacity should be cut, so that its use reaches 100%', 'Made the use of capacity an end in itself.', 'Then deliveries would be late even more often.')],
    why: 'The balance of the two aims depends on what is at stake for the customer. Here, spare capacity is worth its cost.',
  },
  {
    stem: 'A cheap airline sells each seat, turns its planes round in 25 minutes and gives no meals. Many travellers complain, and still they book. What does this show?',
    correct: 'Its balance of the aims suits customers who look at the price',
    wrong: [err('The airline neglects its customers and will soon fail', 'Took service for comfort alone.', 'A low price is a part of customer service too.', true), err('Travellers do not know what they want when they book', 'Blamed the customers.', 'They choose a low fare and give up comfort for it.'), err('Use of resources is the only aim that matters', 'Made a rule out of one case.', 'If flights were late or unsafe, travellers would stay away.')],
    why: 'Customer service has three sides: the thing, its cost and its time. This airline is strong in cost and weak in comfort, and it says so openly.',
  },
  {
    stem: 'A canteen throws away 30 lunches a day, because it does not want to disappoint a single guest. The cook asks whether this is right. What is the best answer?',
    correct: 'Weigh the cost of the 30 lunches against that of guests sent away',
    wrong: [err('Yes, as a guest must not be disappointed at any price', 'Followed one aim without limit.', 'All guests pay for the wasted food in the end.', true), err('No, as food must not be wasted under any conditions', 'Followed the other aim without limit.', 'Then some guests would go hungry each day.'), err('Cook half as much and see how many guests complain', 'Tried it out at the cost of the guests.', 'Past sales show the likely number without an experiment.')],
    why: 'Both aims cannot be reached in full. The right number lies where one more lunch costs as much as it is worth on average.',
  },
  {
    stem: 'The works manager is paid by the hours that the machines run. The store is full of goods that nobody has ordered. What is the root of the trouble?',
    correct: 'The bonus rewards one aim and forgets the customer',
    wrong: [err('The sales staff are too lazy to sell the goods', 'Looked for the fault in another department.', 'Goods were made without asking whether they were wanted.', true), err('The store is too small for the output of the works', 'Treated the symptom.', 'A larger store would only take in more unsold goods.'), err('The machines are too fast and should be replaced', 'Blamed the machines.', 'They only do what they are told to do.')],
    why: 'People do what they are measured by. If running hours alone count, machines run also for the shelf. Orders met in time should be measured too.',
  },
  {
    stem: 'Two workshops repair cars. In A, fitters are busy for 95% of their time, and a repair takes six days. In B, they are busy for 75%, and it takes two days. Which one is better run?',
    correct: 'It depends on what their customers pay for: price or speed',
    wrong: [err('A, as its fitters are hardly ever without work', 'Judged by the use of resources alone.', 'Customers of A do without their car for six days.', true), err('B, as a shorter repair is worth any price to a customer', 'Judged by time alone.', 'Some customers would rather wait and pay less.'), err('Both are equally good, as both of them repair cars', 'Made no difference at all.', 'They have struck quite different balances.')],
    why: 'A taxi driver goes to B, a family with a second car perhaps to A. The balance between the aims has to fit the market of the firm.',
  },
  {
    stem: 'A maker of kitchens promises delivery in ten days. It keeps the promise for six orders out of ten. To raise this, sales suggests promising five days. What do you say?',
    correct: 'First deliver what is promised, and only then promise more',
    wrong: [err('A shorter promise will push the works to be faster', 'Hoped that pressure would help.', 'The works cannot keep ten days. Five would be broken more often.', true), err('Promises do not matter, as kitchens are bought once', 'Forgot what customers tell others.', 'Late kitchens are talked about for years.'), err('The promise should be dropped, so none can be broken', 'Avoided the problem.', 'Customers want to know when their kitchen comes.')],
    why: 'Timing means not only quick, but also reliable. A date that holds is worth more than a short one that does not.',
  },
  {
    stem: 'A printing works accepts any order at any time. Machines are reset 20 times a day, and all jobs are late. What would help customers **and** the use of the machines?',
    correct: 'Grouping similar jobs, with fixed dates for each kind',
    wrong: [err('Taking each new order at once, before the others', 'Gave in to the last caller.', 'This leads to still more resets.', true), err('Asking all customers for a higher price for each job', 'Used money to cover the problem.', 'The jobs would still be late.'), err('Running each job at a faster speed, faults or not', 'Pushed the machines.', 'Time is lost in resetting, and not in printing.')],
    why: 'Fewer resets give more hours for printing. Fixed dates let customers plan. Here, one step serves both aims.',
  },
  {
    stem: 'A fire station has two engines. On most days, neither leaves the garage. A clerk calls this a waste, as machines should be used for at least half of their time. What is wrong?',
    correct: 'Being ready at any moment is the very service',
    wrong: [err('Nothing, and one engine should be sold at once', 'Used a rule of factories for an emergency service.', 'If two fires break out together, one house burns down.', true), err('Machines need to be used for all of their time', 'Went even further in the wrong direction.', 'An engine that is always out cannot answer a call.'), err('The clerk should have counted the crew as well', 'Kept to the idea and widened it.', 'The crew too is there to be ready.')],
    why: 'For a service that must start at once, idle time is a part of the product. The measure has to fit the aim, such as minutes until arrival.',
  },
  {
    stem: 'A tailor finishes shirts of the best cloth in ten days for ₹ 4,000. A buyer needs a plain shirt by tomorrow for ₹ 900. The tailor offers the best cloth once more. Which part of customer service has been missed?',
    correct: 'All three: the thing, the cost and the time',
    wrong: [err('None, as the best quality is the best service', 'Took quality for luxury.', 'The right thing is what the customer asks for: a plain shirt.', true), err('Only the cost, as ₹ 4,000 is more than ₹ 900', 'Saw one side only.', 'The shirt is needed tomorrow, and not in ten days.'), err('Only the time, as ten days are more than one', 'Saw one side only.', 'The price and the kind of shirt do not fit either.')],
    why: 'Customer service means the right thing at the right cost and the right time, measured by the wish of the customer.',
  },
  {
    stem: 'A hospital wants to raise the use of its X-ray machine from 60% to 90%. Which way does **least** harm to patients?',
    correct: 'Fixed times in the evening for patients who can plan',
    wrong: [err('A long queue at the door, so that no minute is lost', 'Let the patients pay for the use of the machine.', 'Sick people would wait for hours.', true), err('More X-rays for each patient, whether needed or not', 'Raised the number and not the benefit.', 'Needless X-rays harm patients.'), err('A second machine, so that there is always one free', 'Lowered the use still further.', 'Two machines would share the same work.')],
    why: 'New hours use the machine when it now stands still. Gaps in the day remain for urgent cases.',
  },
  {
    stem: 'A shop cuts its range from 9,000 to 2,000 goods. Stock turns three times as fast, and a tenth of the customers stay away. Was this wrong?',
    correct: 'Not by itself. Set the gain in cost against the lost customers',
    wrong: [err('Yes, as no step may cost a firm any customers at all', 'Made one aim absolute.', 'Stock for each wish would make all goods dearer.', true), err('No, as stock that turns faster is the main aim of a shop', 'Made the other aim absolute.', 'Without customers, even quick stock does not help.'), err('Yes, as stock ought to turn slowly in a well-run shop', 'Got the measure wrong.', 'Quick turnover means that less money is tied up.')],
    why: 'One aim gained and the other lost. This is a normal conflict. Figures for both sides are needed to judge it.',
  },
];

const SERVICE: Scene[] = [
  {
    stem: 'A hotel at a hill resort is full in May and nearly empty in August. The owner says: “We should do as the makers of fans do, and build up stock.” What do you answer?',
    correct: 'Rooms of August cannot be kept for May. Shift the demand instead',
    wrong: [err('A good idea, if the rooms are cleaned and locked in August', 'Treated a night in a room like a fan.', 'A night that is not sold is gone.', true), err('Then the hotel should be built twice as large for May', 'Planned for the peak alone.', 'The empty rooms of August would double.'), err('Nothing can be done, as services have no planning', 'Gave up too soon.', 'Prices, events and part-time staff even out the season.')],
    why: 'Services cannot be stored. Lower prices or meetings in August bring some demand into the quiet months.',
  },
  {
    stem: 'Customers of a repair shop praise the work, but complain that nobody tells them when their phone is ready. The owner wants to buy a better testing machine. Is this the right step?',
    correct: 'No, as they miss information, and not better repairs',
    wrong: [err('Yes, as better machines are the way to better service', 'Improved what is good already.', 'The work itself is praised.', true), err('Yes, as the machine will repair phones without staff', 'Expected too much from a machine.', 'And customers would still not be told anything.'), err('No, as customers complain whatever a shop does', 'Did not listen.', 'The complaint names a cause that is easy to remove.')],
    why: 'In a service, the way it is given counts as much as the result. A message when the phone is ready costs next to nothing.',
  },
  {
    stem: 'A clinic measures its success by the number of patients seen in an hour. Doctors now take four minutes for each. What is the danger?',
    correct: 'More patients an hour, but some are treated badly',
    wrong: [err('None, as output an hour is the measure of any work', 'Used a measure for equal pieces.', 'Two patients are seldom alike.', true), err('Doctors will earn too little with four minutes each', 'Looked at the pay.', 'The question is what happens to the patients.'), err('The waiting room will be empty, and look unfriendly', 'Looked at a side effect.', 'An empty waiting room harms nobody.')],
    why: 'Output of a service is hard to count, as its quality differs. Return visits and results of treatment should be measured as well.',
  },
  {
    stem: 'A chain of tea stalls wants each cup to taste the same in 300 places. Which idea from the works helps most?',
    correct: 'Fixed amounts and steps for each cup, with short training',
    wrong: [err('A single large tea works that sends out hot cups', 'Copied the works as a whole.', 'Tea must be made where and when it is drunk.', true), err('An inspector who tastes each cup before it is sold', 'Tried to test quality into the product.', 'Nobody can taste each cup in 300 stalls.'), err('No idea at all, as each server has a hand of their own', 'Took differences for granted.', 'Clear steps make them much smaller.')],
    why: 'Services can use methods of the works: fixed steps, measured amounts, simple tools. This makes the result less dependent on the person.',
  },
  {
    stem: 'A maker of tractors earns more with repairs, care contracts and training than with tractors. An old engineer says: “We are a works, and not a service firm.” What do the figures say?',
    correct: 'The firm sells goods and services together, and lives on both',
    wrong: [err('The engineer is right, as tractors can be touched', 'Went by what can be seen.', 'More than half of the earnings come from services.', true), err('The firm should give up tractors and only repair them', 'Went too far.', 'Without tractors in the field, there is nothing to repair.'), err('Services should be free, as they belong to the tractor', 'Gave away the best business.', 'Farmers gladly pay for a tractor that runs at harvest time.')],
    why: 'Most offers are mixtures of goods and services. Operations has to plan fitters, visits and training as carefully as the line.',
  },
  {
    stem: 'A supermarket puts in tills where customers scan the goods themselves. Seen as an operating system, what has changed?',
    correct: 'Customers now do a part of the work of the system',
    wrong: [err('Customers have become an output of the system', 'Mixed up the parts.', 'The output is the service of supplying goods.', true), err('The shop is no longer a service, but a manufacturer', 'Took machines for manufacture.', 'The goods still only change their owner.'), err('Nothing, as the same goods pass through the tills', 'Looked at the goods only.', 'The work at the till has moved to another person.')],
    why: 'In services, customers can be a resource. This saves staff, but the steps must be so easy that anybody can carry them out.',
  },
  {
    stem: 'A restaurant wants to be judged by its kitchen only. “The food is our product,” says the owner. Guests wait 50 minutes, sit in noise and do not come back. What was overlooked?',
    correct: 'Guests buy the evening, of which the food is a part',
    wrong: [err('The food must have been worse than the owner thinks', 'Looked for the fault in the kitchen.', 'Nothing in the story speaks against the food.', true), err('The guests came at the wrong time of the day', 'Blamed the guests.', 'They come when they are hungry.'), err('The prices were too low for a good restaurant', 'Named something that is not in the case.', 'Higher prices would not shorten the wait.')],
    why: 'Goods and service come in one package here. Time and surroundings belong to the product.',
  },
  {
    stem: 'A courier firm brings a parcel to the right address in two days, but the vase inside is broken. The firm says: “Our service is transport, and we did transport it.” Is this a good argument?',
    correct: 'No, as the right place includes the right condition',
    wrong: [err('Yes, as transport changes the place and nothing else', 'Took the definition too literally.', 'Just because nothing else should change, the vase must arrive whole.', true), err('Yes, as the vase was made by somebody else', 'Passed on the blame.', 'It was whole when it was handed over.'), err('No, as two days are too long for a vase', 'Named the wrong reason.', 'Nothing is said about a promise that was broken.')],
    why: 'In transport, customers want movement as it was agreed: whole, in time and at the agreed cost.',
  },
  {
    stem: 'An online seller of shoes gets a quarter of them back. Its owner thinks of it as a supplier only. Which operations need more care?',
    correct: 'Taking back, checking and storing again what comes back',
    wrong: [err('Making the shoes, as a quarter of them must be faulty', 'Drew a quick conclusion.', 'Most of them come back because they do not fit.', true), err('None, as returned goods are a matter for the customer', 'Looked away.', 'Returned shoes tie up money and space of the seller.'), err('Only advertising, so that more shoes are sold in all', 'Answered with more of the same.', 'A quarter of the additional pairs would come back too.')],
    why: 'Supply means more than sending goods out. The way back has to be planned like the way there. Better advice on sizes would shorten it.',
  },
  {
    stem: 'A city bus line cuts its service at night, as buses are nearly empty then. Fewer people now take the bus in the evening too. Why might this be so?',
    correct: 'Without a safe way back, they do not set out by bus',
    wrong: [err('In this city, hardly anybody needs a bus after dark', 'Took few passengers for little need.', 'They still go out. They now go home by other means.', true), err('Buses in the evening have become slower than before', 'Made up a fact.', 'Nothing has changed in the evening buses.'), err('People do not like to share a bus with others', 'Named something that was true before.', 'It does not explain why fewer come now.')],
    why: 'Customers see a service as a whole. A part that looks badly used may be what makes the rest worth having.',
  },
  {
    stem: 'A maker of soaps and a hair salon both want to cut their cost by working only two days a week at full speed. For whom can this work?',
    correct: 'For the maker of soaps, as soap can be stored for the week',
    wrong: [err('For both, as full speed is cheaper for any kind of work', 'Overlooked the customers.', 'Haircuts are wanted on the other days too.', true), err('For the salon, as customers can come on the two days', 'Expected customers to follow the plan.', 'Many of them would go to another salon.'), err('For neither, as staff must be paid for the whole week', 'Set up a rule.', 'Staff may work on other goods or part-time.')],
    why: 'Goods part making from using, and stock bridges the gap. In a service, both happen together.',
  },
  {
    stem: 'A software firm says that it has no operations function, as it has no machines and no store. Its customers wait for three days until a fault is put right. What do you think?',
    correct: 'It has one: finding faults and helping customers is its work',
    wrong: [err('It is right, as operations needs machines and material', 'Took operations for a machine shop.', 'Any work that serves customers has inputs, steps and results.', true), err('It has one only if it sells its software on disks', 'Tied it to a thing that can be touched.', 'The way of delivery does not matter.'), err('It should buy machines, so that it gets such a function', 'Turned the matter upside down.', 'The function is there, but nobody manages it.')],
    why: 'Queues, capacity and quality exist here as well. Once this is seen, the three days can be tackled with the usual tools.',
  },
];

const FEEDBACK: Scene[] = [
  {
    stem: 'A filling line is checked once a month. In March it was found that all bottles since the 3rd held too little. How should the control be changed?',
    correct: 'Checks each hour, so that a fault is caught early',
    wrong: [err('A stricter check at the end of each month', 'Improved the check and not its timing.', 'Faulty bottles of a whole month would still be out.', true), err('No checks, as they came too late anyway', 'Threw out the idea with its fault.', 'Without checks, the fault would still be there.'), err('A larger bottle, so that nobody notices', 'Hid the fault.', 'Customers would still get too little.')],
    why: 'Feedback is worth something only if it comes in time to correct the process. The longer the gap, the more goods are wrong.',
  },
  {
    stem: 'A hotel asks each guest to fill in a card with 20 questions. The cards are kept in a cupboard. What is missing in this system?',
    correct: 'The step from the result back to a change in the work',
    wrong: [err('More questions, as twenty do not cover each detail', 'Asked for more data.', 'The data at hand are not used.', true), err('Nothing, as the guests have given their feedback', 'Stopped half-way.', 'Feedback that changes nothing is only paper.'), err('A better cupboard, sorted by date and room number', 'Improved the filing.', 'Nobody reads the cards.')],
    why: 'Control has three steps: measure, compare with the plan, put right. The hotel stops after the first one.',
  },
  {
    stem: 'A cook finds in the evening that the curry was too salty. Which point of control would have been cheapest?',
    correct: 'Tasting while cooking, before the last salt goes in',
    wrong: [err('Counting the plates that come back half full', 'Measured at the output.', 'By then the guests have been annoyed.', true), err('Asking the guests for their view on the next day', 'Measured even later.', 'Nothing can be saved any more.'), err('Weighing the empty pot after the meal is over', 'Measured something that says nothing.', 'The weight of the pot does not show the salt.')],
    why: 'Control during the conversion can still change the result. Control of the output only tells what went wrong.',
  },
  {
    stem: 'A saw mill gets logs of very different quality. All boards are sorted at the end, and a third is thrown away. Where should control begin?',
    correct: 'At the input, by sorting the logs before sawing',
    wrong: [err('At the output, with a second look at each board', 'Repeated what is done already.', 'It finds poor boards, but it does not prevent them.', true), err('At the customers, by asking which boards they liked', 'Went too far down the way.', 'Poor boards are known to the mill already.'), err('Nowhere, as wood is a natural product and differs', 'Accepted the waste.', 'Just because logs differ, sorting them pays.')],
    why: 'Work on a log that gives poor boards is wasted. Control at the gate saves the cost of the later steps.',
  },
  {
    stem: 'A works counts as output all units made, sold or not. A second one counts only units that customers have accepted. Which count tells more about the operating system?',
    correct: 'The second, as only accepted units are worth something',
    wrong: [err('The first, as it is higher and shows the full effort', 'Mixed up effort and result.', 'Units that nobody accepts are cost without value.', true), err('Both tell the same, as each unit made is sold one day', 'Made a hopeful guess.', 'Faulty or unwanted units may never be sold.'), err('Neither, as output should be counted in hours of work', 'Counted an input.', 'Hours show what goes in, and not what comes out.')],
    why: 'The task of the system is to add value for customers. Its measure should show this value.',
  },
  {
    stem: 'A bakery adds a new oven, but the number of loaves stays the same. Dough is kneaded in one small machine. What does the system view tell the owner?',
    correct: 'The slowest step limits the whole, and this is kneading',
    wrong: [err('The oven is faulty and should be sent back', 'Looked at the last change only.', 'The oven is waiting for dough.', true), err('A third oven is needed to raise the output', 'Went on in the wrong place.', 'It would wait for dough as well.'), err('The bakers should be paid for each loaf from now on', 'Expected money to solve it.', 'The kneading machine would not get larger.')],
    why: 'Steps of a system depend on each other. More capacity helps only at the step that holds back the others.',
  },
  {
    stem: 'A sugar mill lets its hot waste water run into a canal. “That is not our output,” says the manager. How would you look at it?',
    correct: 'It is an unwanted output, and perhaps a useful input elsewhere',
    wrong: [err('The manager is right, as nobody pays for the water', 'Counted only what is sold.', 'The canal and the people along it bear the cost.', true), err('It is an input, as the mill had to bring it in first', 'Looked at the wrong end.', 'What matters here is the hot water that leaves.'), err('It is feedback, as it comes back to the mill later', 'Misused the word.', 'Feedback is information on results.')],
    why: 'All that leaves the system belongs to its outputs. The heat could dry cane fibre or warm the juice, and the water could be cleaned and used again.',
  },
  {
    stem: 'Sales launches a campaign for umbrellas in May. The works hears of it in June, when shops are empty. What would have prevented this?',
    correct: 'One plan, on which sales and operations have agreed',
    wrong: [err('A larger store for umbrellas throughout the year', 'Paid for a lack of talk with stock.', 'Stock of all goods at all times would be very dear.', true), err('No campaigns, as they disturb the works', 'Put the works above the customers.', 'More orders are welcome if they can be met.'), err('Faster machines for the making of umbrellas', 'Looked for a technical way.', 'The machines were not told in time.')],
    why: 'Marketing stands on the side of demand, and operations on that of supply. A business does well when both meet.',
  },
  {
    stem: 'A finance manager stops the purchase of a ₹ 3 lakh cooling unit to save money. In summer, milk worth ₹ 8 lakh turns sour. What is the lesson?',
    correct: 'Finance and operations must look at such a case together',
    wrong: [err('Finance should not be asked about machines at all', 'Shut out one side.', 'Then money would be spent without a check.', true), err('Money for machines should be given without limits', 'Drew the opposite conclusion.', 'Some machines are not worth their price.'), err('The milk should have been bought at a lower price', 'Looked at another cost.', 'Cheaper milk turns sour as well.')],
    why: 'Finance sees the price of the unit, and operations sees the risk. Only together do they see the whole sum.',
  },
  {
    stem: 'The works managers of a toy maker and of a hospital change places for a week. To their surprise, both find much that they know. Why is this so?',
    correct: 'Both turn inputs into results, with steps, queues and control',
    wrong: [err('By chance only, as treating people is not like making toys', 'Looked at what is worked on, and not at how work runs.', 'The way through the system is alike, though toys and patients are not.', true), err('Hospitals buy toys, so the two know each other as customers', 'Looked at the trade between them.', 'The question is about how both of them work.'), err('Both make goods for stock, and so they plan alike', 'Took a treatment for a good.', 'A treatment cannot be kept in stock.')],
    why: 'The view of a system with input, conversion, output and feedback fits any work. This is why its methods can be carried from one field to another.',
  },
  {
    stem: 'A call centre plans 40 staff for each hour of the day. In fact, 90 callers wait at 10 o’clock and none at 3. What should the feedback be used for?',
    correct: 'For a plan of staff that follows the calls of each hour',
    wrong: [err('For a letter that asks callers to be more patient', 'Put the task on the customers.', 'They call when they need help.', true), err('For a bonus to staff who are on duty at 10 o’clock', 'Paid for the rush without easing it.', 'The queue would stay as long as it is.'), err('For a plan with 40 staff, but with better chairs', 'Kept the fault in the plan.', 'The number of staff does not fit the hours.')],
    why: 'The result differs from the plan at the same hours each day. So the plan has to change, and not only the work of one day.',
  },
  {
    stem: 'A weaver sells cloth at ₹ 90 a metre. Yarn costs ₹ 90 a metre too. The weaver says: “At least the input is covered.” What does the system view say?',
    correct: 'The conversion adds no value, so the work is done for nothing',
    wrong: [err('The system is in balance, as input and output are equal', 'Took equal sums for success.', 'Wages, power and the loom are not covered.', true), err('The output should be cut, as it is larger than the input', 'Compared the wrong things.', 'In rupees, both are equal.'), err('The yarn is an output, so its price should not be counted', 'Mixed up the ends of the system.', 'Yarn goes into the weaving.')],
    why: 'A system lives on the difference between what customers pay and what goes in. Either the cloth must be worth more, or the inputs must cost less.',
  },
];

const TRENDS: Scene[] = [
  {
    stem: 'A maker of files reads about lean production and cuts all its stock in a single week. Its supplier of steel is often three weeks late. What happens?',
    correct: 'The line stops, as the cause of the stock is still there',
    wrong: [err('Cost falls at once, as stock is waste in any case', 'Took a slogan for a method.', 'The stock covered up a real weakness.', true), err('The supplier delivers in time, as there is no stock', 'Expected the supplier to change by itself.', 'It may not even know of the new plan.'), err('Nothing, as stock has no influence on the line', 'Overlooked what stock is for.', 'It keeps the line running when steel is late.')],
    why: 'Lean firms first remove the reasons for stock, such as late deliveries and long set-ups. Then stock can go down step by step.',
  },
  {
    stem: 'A bank wants to cut the time for a loan from 20 days to 19 by giving clerks faster computers. A rival gives loans in one day. What should the bank think about?',
    correct: 'Building up the whole process anew, from the application on',
    wrong: [err('Even faster computers, until the 20 days have become 15', 'Went on with small steps.', 'The papers wait on desks, and not in computers.', true), err('A quality circle that looks at the forms once a month', 'Chose a tool for steady steps.', 'The gap is too wide for them.'), err('An advertisement that praises careful checks', 'Tried to talk the gap away.', 'Customers will go where they get money sooner.')],
    why: 'If the gap is as wide as this, small steps do not help. Re-engineering asks how the work would be done if it started today.',
  },
  {
    stem: 'A firm calls itself a “total quality” company. It has doubled the number of inspectors at the end of the line. Has it understood the idea?',
    correct: 'No, as quality should come about in each step of the work',
    wrong: [err('Yes, as more inspectors find more faults than before', 'Mixed up finding and preventing.', 'Each fault that is found has already cost money.', true), err('Yes, as the word “total” means a total check of all goods', 'Read the word in its own way.', '“Total” means all people and all steps.'), err('No, as three times as many inspectors would be needed', 'Asked for more of the same.', 'The place of quality is wrong, and not the number.')],
    why: 'Total quality management puts quality into the hands of everybody. Inspectors at the end only sort.',
  },
  {
    stem: 'A shoe maker moves its sewing to another continent, as wages are lower there. Shoes now take ten weeks to arrive, and fashion changes in six. What was left out?',
    correct: 'Time, which counts as much as wages for fashion goods',
    wrong: [err('Nothing, as low wages decide in a global market', 'Looked at one cost only.', 'Shoes that arrive out of fashion are sold at a loss.', true), err('The quality of sewing, which is poor in other places', 'Made up a fact.', 'Good and poor sewing are found everywhere.'), err('The colour of the shoes, which should be changed', 'Looked at the product.', 'By the time the new colour arrives, it is out of fashion too.')],
    why: 'Global markets open many sites. The choice needs all costs: wages, freight, stock on the way and goods that come too late.',
  },
  {
    stem: 'After a round of downsizing, a third of the staff has left a maker of turbines. Wages fell by 30%. A year later, faults have doubled. What is a likely reason?',
    correct: 'With the people, knowledge and time for care have gone',
    wrong: [err('Those who stayed are angry and make faults on purpose', 'Suspected people without a reason.', 'More work and less knowledge explain the faults well enough.', true), err('Turbines have become more difficult to make in a year', 'Looked for a cause outside.', 'The product is the same.'), err('The cut was too small and should have been one half', 'Asked for more of the same.', 'This would take away still more knowledge.')],
    why: 'Downsizing cuts cost quickly. If the work stays the same and only heads are cut, the cost comes back as faults and delays.',
  },
  {
    stem: 'A small maker of chairs with 12 people competes with a giant that sells at half the price. Which way is most likely to work?',
    correct: 'Chairs made to order in a week, which the giant cannot do',
    wrong: [err('The same chairs as the giant, sold at the same price', 'Met the giant where it is strongest.', 'With 12 people, its cost cannot be matched.', true), err('Twelve different trades, so that one of them pays', 'Split up its strength.', 'Twelve people cannot do twelve trades well.'), err('Large batches for stock, as the giant makes them', 'Copied the method of the giant.', 'Large batches need money and space that are missing.')],
    why: 'Small has become beautiful where wishes differ and speed counts. Flexible work is hard for a giant with long runs.',
  },
  {
    stem: 'Workers of a bottling plant have sent in 200 ideas. None was answered. Now the box stays empty, and the manager says: “They are not interested.” What is your view?',
    correct: 'They were, until they saw that nothing came of it',
    wrong: [err('The manager is right, as an empty box proves it', 'Took the result for the cause.', '200 ideas show a lot of interest.', true), err('Two hundred ideas are enough for the next ten years', 'Counted ideas, and not improvements.', 'None of them has been carried out.'), err('The box should be moved to a more visible place', 'Treated the symptom.', 'The box was found 200 times.')],
    why: 'Involving workers means that they are heard, get an answer and may carry out good ideas. A box by itself is not enough.',
  },
  {
    stem: 'A maker of paints has to clean its water by law and does so at the end of a pipe, at ₹ 40 lakh a year. Which question follows the newer way of thinking?',
    correct: 'How can the paint be made so that less dirt comes about?',
    wrong: [err('How can the rule be read so that less must be cleaned?', 'Looked for a gap in the law.', 'The dirt would go into the river.', true), err('How can the cleaning at the pipe be done at night?', 'Kept the way of cleaning.', 'The time of day does not change the amount.'), err('How can the ₹ 40 lakh be hidden in other costs?', 'Hid the cost.', 'It would still be paid each year.')],
    why: 'Care for the environment moves from the end of the pipe to the design of product and process. What does not arise need not be cleaned.',
  },
  {
    stem: 'A maker of scooters forces its suppliers to hold the stock that it no longer wants. It calls this supply chain management. Is it?',
    correct: 'No, as the stock is still in the chain and still has to be paid for',
    wrong: [err('Yes, as the firm itself now has hardly any stock left', 'Looked at one link only.', 'The suppliers will put the cost into their prices.', true), err('Yes, as suppliers are there to serve the largest firm in the chain', 'Took power for planning.', 'A chain is planned for the good of the whole.'), err('No, as in a well-run chain no firm holds any stock', 'Set the mark too high.', 'Some stock is needed where supply and demand differ.')],
    why: 'The chain as a whole should become cheaper and faster. Shared figures and shorter times lower the stock of all links.',
  },
  {
    stem: 'An owner buys a robot because rivals have one. It could weld 500 frames a day. The works sells 40. What was forgotten?',
    correct: 'Technology has to fit the demand and the strategy',
    wrong: [err('A second robot, in case the first one breaks down', 'Doubled the mistake.', 'Even one is idle for most of the day.', true), err('A larger hall, so that the robot can work faster', 'Looked at the space.', 'The robot has far more speed than needed.'), err('Nothing, as modern machines pay in the long run', 'Trusted in progress as such.', 'A machine pays through the work that it does.')],
    why: 'A new machine is a means. The question comes first: what do we want to be better at, and does this machine help?',
  },
  {
    stem: 'A maker of batteries wants to be the cheapest, the fastest and the most flexible, with the best quality, all from next month. What advice fits?',
    correct: 'Choose what matters most to its customers, and start there',
    wrong: [err('Go ahead, as modern firms are good at everything at once', 'Took a wish for a plan.', 'Even the best firms built up their strengths one after the other.', true), err('Give up, as a firm can be good at one thing only', 'Went to the other extreme.', 'Good quality often lowers cost as well.'), err('Copy the rival with the highest sales, step by step', 'Handed over the choice to a rival.', 'What fits the rival need not fit the own customers.')],
    why: 'Operations becomes a competitive advantage when it is built around a clear choice. Often quality comes first, and speed and cost follow from it.',
  },
  {
    stem: 'A maker of kitchen scales sends its new model to the shops 14 months after the first idea. Rivals need five. Design, tools, tests and purchase follow each other. What would help most?',
    correct: 'Teams from all departments that work side by side',
    wrong: [err('A stricter deadline for each department in the row', 'Pushed each link, but kept the row.', 'The waiting between the departments remains.', true), err('Leaving out the tests, as they take the longest', 'Cut the wrong step.', 'Faults would show up at the customers.'), err('Fewer new models, so that nobody notices the delay', 'Stepped back from the race.', 'Rivals would fill the gap.')],
    why: 'Time has become a weapon. Work in parallel, with purchase and works at the table from the first day, saves months and later changes.',
  },
];

export const sceneTemplates: Template[] = ([
  { id: 'T01.balance-of-aims', conceptId: 'c4', scenes: AIMS, hints: ['Look at the case once as the customer and once as the owner.', 'What does each side lose with each of the answers?'] },
  { id: 'T01.running-a-service', conceptId: 'c3', scenes: SERVICE, hints: ['What is different from making and storing goods?'] },
  { id: 'T01.system-and-control', conceptId: 'c2', scenes: FEEDBACK, hints: ['Draw the system: what goes in, what happens, what comes out, and who looks at the result?'] },
  { id: 'T01.modern-ideas-with-sense', conceptId: 'c8', scenes: TRENDS, hints: ['What is the main idea of the approach, and does the firm follow it?'] },
] as const).map((x) => sceneTemplate({ ...x, hints: [...x.hints], difficulty: 'complex' }) as unknown as Template);
