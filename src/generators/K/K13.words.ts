/** K13 word templates: strategies at work, two prices for one product, yield management, and keeping a price effective. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Scene } from '../C/costing.shared';
import { twoMarks } from './K14.shared';

const YIELD = [
  fact('Yield management suits a business whose capacity is fixed for the day.', 'Yield management suits a business that can add capacity at short notice.', 'If more places could be made at once, there would be no need to share them out.'),
  fact('Yield management deals with places that perish if they are not sold in time.', 'Yield management deals with goods that can wait in a store until a buyer comes.', 'An empty seat is worth nothing once the coach has left.'),
  fact('One more guest must cost little for yield management to work well.', 'One more guest must cost much for yield management to work well.', 'Only then does almost any price add to the result of the day.'),
  fact('Yield management needs buyers who differ in what they will pay.', 'Yield management needs buyers who all value the service alike.', 'If all paid the same, there would be nothing gained by keeping a place.'),
  fact('Selling in advance gives the firm time to change its prices as places fill up.', 'Selling in advance ties the firm to the price of the first day.', 'Bookings that come in early or late show how strong demand is.'),
  fact('A fence keeps those who would pay the full price from using the low one.', 'A fence keeps those who pay the low price from using the service.', 'A rule such as “book three weeks ahead” suits a holiday, but not an urgent trip.'),
  fact('A full house can bring in less than a house that is nine tenths full.', 'A full house always brings in more than a house that is nine tenths full.', 'It depends on the prices. Places sold too cheaply may have shut out better buyers.'),
  fact('A low price should be refused if a later buyer at the full price is likely enough.', 'A low price should be accepted as long as a place is free.', 'The place could be worth more to a later buyer, multiplied by the chance that one comes.'),
  fact('Places are sold beyond capacity because some who book do not come.', 'Places are sold beyond capacity because more can be made if all come.', 'The aim is to fill places that would stay empty. If all come, somebody has to be refused.'),
  fact('The share of places kept for late buyers is worked out again as the day comes nearer.', 'The share of places kept for late buyers is fixed once, before booking opens.', 'With each week more is known about how many late buyers will come.'),
  fact('Yield puts price and use of capacity into one figure.', 'Yield shows only how much of the capacity is in use.', 'It compares what was earned with what a full house at the full price would bring.'),
  fact('Railways, hotels and cinemas can use yield management as airlines do.', 'Yield management works for airlines alone, as others have no fixed capacity.', 'A train, a hotel and a cinema all have a fixed number of places that perish.'),
];

const LEADERS = [
  fact('A cost leader may charge the same price as others and keep a larger margin.', 'A cost leader has to charge the lowest price in the market.', 'Low cost gives the choice: a lower price, or more profit at the usual one.'),
  fact('Buyers won by a low price alone leave when somebody else is cheaper.', 'Buyers won by a low price alone stay when somebody else is cheaper.', 'Nothing else ties them to the firm. Low loyalty is a risk of cost leadership.'),
  fact('A better product earns more only if the extra price is above the extra cost.', 'A better product earns more whenever buyers notice that it is better.', 'Buyers may notice it and still not pay enough to cover what it costs.'),
  fact('A product that stands apart makes buyers less sensitive to its price.', 'A product that stands apart makes buyers more sensitive to its price.', 'They cannot find quite the same thing elsewhere, so a small rise does not drive them away.'),
  fact('A firm can stand apart by quality, by features, or by being easy to get.', 'A firm can stand apart by its price alone, and by nothing else.', 'Service, quality, features and availability all give reasons to choose one product over another.'),
  fact('A feature that rivals copy within months gives no lasting right to a higher price.', 'A feature gives a lasting right to a higher price, even if rivals copy it within months.', 'Once all offer it, buyers no longer pay extra for it.'),
  fact('Cost leadership calls for a steady watch on cost along the whole chain.', 'Cost leadership calls for one large saving in the factory.', 'Rivals learn and catch up. Suppliers, transport and shops hold cost as well.'),
  fact('Target costing helps a cost leader, as it starts from the price buyers will pay.', 'Target costing helps a cost leader, as it adds a margin to the cost of the design.', 'The allowed cost is the market price less the profit wanted. The design has to fit it.'),
  fact('Saving on what buyers care about can destroy a premium.', 'Saving on any part of a product leaves its premium as it was.', 'People pay more for certain qualities. If these go, so does the reason to pay.'),
  fact('A name for poor quality can make even a low price hard to sell.', 'A name for poor quality does no harm as long as the price is low.', 'Buyers fear repairs and early replacement, which make a cheap product dear.'),
  fact('Pride in owning a product is a part of what some buyers pay for.', 'Pride in owning a product has no effect on what buyers pay.', 'Owning a known or admired product has a value of its own, called esteem value.'),
  fact('A firm with small volume will find it hard to be the cost leader.', 'A firm with small volume will find it easy to be the cost leader.', 'Fixed cost is spread over fewer units, and it buys on worse terms.'),
];

const TWO = [
  fact('Two prices for one product work only if buyers at the low price cannot sell to the others.', 'Two prices for one product work even if buyers at the low price can sell to the others.', 'Otherwise traders buy cheaply in one group and sell to the other, and the high price breaks down.'),
  fact('The group that is less sensitive to price should pay more.', 'The group that is more sensitive to price should pay more.', 'It loses few buyers when the price goes up.'),
  fact('With two groups, marginal revenue should be the same in both.', 'With two groups, the price should be the same in both.', 'If one more unit brings more in one group, a unit should be moved there from the other.'),
  fact('A price below full cost in the second market can still add profit.', 'A price below full cost in the second market has to reduce profit.', 'With idle capacity and fixed cost covered elsewhere, each unit above marginal cost adds contribution.'),
  fact('A lower price for students can bring in people who would not have come at all.', 'A lower price for students only takes money from people who would have come anyway.', 'Some would stay away at the full price. Their contribution is new.'),
  fact('It costs money to tell groups apart, and this must be set against the gain.', 'It costs nothing to tell groups apart, so any gain is worth having.', 'Cards, checks and staff at the gate are costs of having two prices.'),
  fact('Two prices for one product can be stopped by competition law if they harm rivals or buyers unfairly.', 'Two prices for one product can never be a matter for competition law.', 'A large firm may not use them to drive others out or to favour some traders.'),
  fact('If all groups value the product alike, a second price brings nothing.', 'If all groups value the product alike, a second price brings more buyers.', 'The best price is then the same for each of them.'),
  fact('A time of day can be the fence between two groups of buyers.', 'Only a person’s age can be the fence between two groups of buyers.', 'A cheap morning show draws those with free time, while office workers come in the evening.'),
  fact('Freight and packing for a far market belong to the marginal cost of that market.', 'Freight and packing for a far market should be spread over all markets.', 'They arise only for units sold there, so they decide how many to send.'),
  fact('Buyers who learn that others pay less may lose trust in the firm.', 'Buyers who learn that others pay less do not mind, as long as their own price stays the same.', 'A reason that all can see, such as an early booking, makes the difference easier to accept.'),
  fact('With short capacity, the unit should go to the group where it brings the highest marginal revenue.', 'With short capacity, the unit should go to the group that pays the highest price.', 'To sell one more unit there, the price of all others in that group must come down.'),
];

const EFFECT = [
  fact('An effective price has to be acceptable to the maker, the trader and the buyer.', 'An effective price has to be acceptable to the maker alone.', 'If the trader earns too little or the buyer finds it too high, the product does not move.'),
  fact('The profit gap is the profit wanted less the profit that present prices bring.', 'The profit gap is the present price less the full cost of a unit.', 'It shows how much must come from lower cost, more volume or a better price.'),
  fact('Feasible prices are worked out for several levels of capacity.', 'Feasible prices are worked out for full capacity only.', 'Cost per unit changes with volume, and nobody knows the volume in advance.'),
  fact('Cost reduction should be looked at before the price is raised.', 'Cost reduction should be looked at only after a higher price has failed.', 'A gap closed by lower cost needs no buyer’s consent.'),
  fact('A price needs a review even when it works well.', 'A price needs a review only when sales fall.', 'Costs, rivals and buyers change. Waiting for a fall in sales is waiting too long.'),
  fact('Use of rooms and yield both depend on what rivals do, so they are weak measures of a manager.', 'Use of rooms and yield depend on the manager alone, so they are fair measures.', 'A new hotel next door lowers both, however good the work is.'),
  fact('The result is better compared with the best that was possible that night.', 'The result is better compared with the best night of the year.', 'This is the opportunity model. It takes the demand of the night as given.'),
  fact('Staff paid by the number of bookings may fill places with cheap groups.', 'Staff paid by the number of bookings will keep places for full-price guests.', 'Their pay rises with each group, whatever price it pays.'),
  fact('A pricing system that decides everything can make staff lose interest.', 'A pricing system that decides everything makes staff more careful.', 'They no longer use their own judgement, and nobody asks for it.'),
  fact('Regular guests may leave if they find that strangers pay less.', 'Regular guests stay loyal even if they find that strangers pay less.', 'Short-term gain has to be weighed against loyalty.'),
  fact('Following the price of the leader is risky if the firm’s own cost is higher.', 'Following the price of the leader is safe even if the firm’s own cost is higher.', 'The leader can live with a price at which the follower loses money.'),
  fact('A price a little above the leader’s can hold if service or warranty is better.', 'A price a little above the leader’s cannot hold, even if service is better.', 'Some buyers pay for longer cover or quicker repairs.'),
];

type Way = 'low' | 'apart' | 'yield' | 'follow';
const ways = classifyTemplate<Way>({
  id: 'K13.strategy-at-work',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    low: { label: 'Cost leadership', means: 'This fits a firm that lives by having the lowest cost.' },
    apart: { label: 'Product differentiation', means: 'This fits a firm that offers something others do not, and asks more for it.' },
    yield: { label: 'Yield management', means: 'This fits places that perish, sold at prices that change with demand.' },
    follow: { label: 'Following the price of others', means: 'This fits a firm that takes its price from the market leader or its rivals.' },
  },
  ask: 'Which approach to pricing is at work?',
  hints: ['Does the firm look at its cost, its own special product, its empty places or its rivals?'],
  items: [
    item('A snack maker runs few recipes on fast machines, buys flour by the shipload, and undercuts everyone.', 'low', 'follow', 'Everything is built to make the cost of a packet the lowest.'),
    item('A chain of plain rooms for travellers has no lobby, no restaurant and one kind of bed. Its rates are the lowest in town all year.', 'low', 'yield', 'It has taken cost out of every part of the service, and the rates do not move with demand.'),
    item('A cement maker spends each year on saving power. It sells a little below all others and still earns more on each bag.', 'low', 'apart', 'The cement is like that of others. Its low cost makes the difference.'),
    item('A watch maker offers repairs for life and asks a third more than others.', 'apart', 'follow', 'Buyers pay for something they do not get elsewhere.'),
    item('A shoe firm makes a sole that nobody else has, and runners pay twice the usual price.', 'apart', 'low', 'The special sole is the reason for the higher price.'),
    item('A tea garden sells single-garden tea in signed tins to people who collect it.', 'apart', 'yield', 'Buyers pay for origin and for the pride of owning it.'),
    item('A cinema sells the front rows cheaply at noon and dearly on Saturday night.', 'yield', 'apart', 'Seats perish with each show, and the price moves with demand.'),
    item('A ferry gives low fares to those who book two months ahead, and closes them when a third of the places are gone.', 'yield', 'low', 'It keeps places for later travellers who pay more.'),
    item('A hotel sells a few more rooms than it has, since some guests never arrive.', 'yield', 'low', 'Overbooking is a part of getting the most from rooms that perish.'),
    item('A small paint firm waits for the largest maker’s new price list each April and copies it.', 'follow', 'low', 'It takes the leader’s price as given.'),
    item('A petrol pump looks at the board of the pump across the road every morning.', 'follow', 'yield', 'Its price comes from the rival next door.'),
    item('A scooter maker asks ₹ 2,000 more than the market leader, and moves whenever the leader moves.', 'follow', 'apart', 'The price is tied to that of the leader at a fixed distance.'),
  ],
});

type Can = 'yes' | 'mixed' | 'resale' | 'alike';
const canSplit = classifyTemplate<Can>({
  id: 'K13.will-two-prices-work',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    yes: { label: 'Two prices can work here', means: 'This fits groups that differ, can be told apart, and cannot sell to each other.' },
    mixed: { label: 'The groups cannot be told apart', means: 'This fits a case in which anyone can claim the low price.' },
    resale: { label: 'The low-price group can sell to the other', means: 'This fits goods that travel easily from one group to the other.' },
    alike: { label: 'Both groups value the product alike', means: 'This fits groups that would react to a price in the same way.' },
  },
  ask: 'Will a lower price for one of the groups work?',
  hints: ['Check three things: do the groups differ, can they be told apart, can they trade with each other?'],
  items: [
    item('A swimming hall wants to charge less before noon. Pensioners come then, and office workers cannot.', 'yes', 'alike', 'The hour separates the groups, and a swim cannot be passed on.'),
    item('A museum wants a low price for school classes that come with a teacher and a letter from the school.', 'yes', 'mixed', 'The letter proves who belongs to the group, and a visit cannot be sold on.'),
    item('A dentist wants to charge less in a poor village clinic than in the city, 90 km away.', 'yes', 'resale', 'Treatment cannot be passed on, and few city patients would travel so far.'),
    item('A power company wants a lower rate for farmers’ pumps, which have a meter of their own.', 'yes', 'resale', 'The meter keeps the groups apart, and power cannot easily be sold on.'),
    item('A web shop wants to give 20% off to “people who are short of money”. Buyers tick a box.', 'mixed', 'alike', 'Everybody can tick the box.'),
    item('A zoo wants a lower price for local people, but does not want to ask for any proof.', 'mixed', 'resale', 'Without proof every visitor can claim to be local.'),
    item('A juice bar wants to charge less to “those who would not come otherwise”.', 'mixed', 'alike', 'No sign shows who these people are.'),
    item('A battery maker wants to sell cheaply in one state and dearly in the next. Traders cross the border daily.', 'resale', 'mixed', 'Traders would buy where it is cheap and sell where it is dear.'),
    item('A publisher wants to sell the same printed book to students at half price, any number of copies.', 'resale', 'alike', 'Students could buy copies for others and sell them on.'),
    item('A cement firm wants a low price for small builders and a high one for large builders in the same town.', 'resale', 'alike', 'Small builders could buy more than they need and pass it on.'),
    item('A swimming hall wants to charge less to guests born in the first half of the year. It checks the date on an identity card.', 'alike', 'mixed', 'The card tells the groups apart, but a month of birth does not change what people will pay.'),
    item('A dentist wants to charge less to people from the east of a town than to those from the west, and checks addresses. A survey shows the same demand in both parts.', 'alike', 'yes', 'With the same demand, the best price is the same in both parts.'),
  ],
});

const railway = matchTemplate({
  id: 'K13.match-measure-and-meaning',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'A railway wants to earn more from the trains it has. Match each measure with what it means.',
  heads: ['Measure', 'What it means'],
  pairs: [
    ['Reservation against cancellation', 'More people are let on the train than there are berths, by a planned number'],
    ['Waiting list', 'People hope for places that others may give back, with no promise'],
    ['Automatic upgrade', 'A passenger is moved to an empty berth in a better class without paying more'],
    ['Short-notice quota at a higher fare', 'Some berths are held back for those who must travel at once'],
    ['Slack-season fare', 'The fare comes down in months when trains run half empty'],
    ['Clone train', 'A second train follows on the same route when many are left waiting'],
    ['Add-on revenue', 'Money comes from food, parcels and advertisements on the train'],
    ['Surge fare with a cap', 'The fare goes up as berths are sold, but not beyond a limit'],
  ],
  hints: ['Ask what each measure does with empty berths, and with people who have no berth.'],
});

const steps = matchTemplate({
  id: 'K13.match-step-and-result',
  conceptId: 'c8',
  difficulty: 'medium',
  intro: 'A firm looks for an effective price step by step. Match each step with what it settles.',
  heads: ['Step', 'What it settles'],
  pairs: [
    ['Read the financial statements', 'What the firm earns on sales and capital today'],
    ['Study cost behaviour', 'Which costs move with volume and which do not'],
    ['Find the profit gap', 'How much more profit is wanted than present prices bring'],
    ['Plan cost reduction', 'What can be saved before buyers are asked for more'],
    ['List feasible prices', 'Which price would do at 60%, 75% and 90% of capacity'],
    ['Choose the effective price', 'Which price suits the maker, the trader and the buyer'],
    ['Control costs', 'Whether costs stay at the level on which the price rests'],
    ['Review and reset', 'Whether rivals, costs or buyers have changed since then'],
  ],
  hints: ['The steps go from the present position to a price, and then to keeping it right.'],
});

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A small oil mill follows every price cut of the largest brand. Its cost per litre is ₹ 6 higher. It has lost money for three quarters. Its oil is pressed cold and is liked by cooks who care about taste. What fits this firm best?',
    correct: 'Ask more from the cooks who want this oil, and stop following the brand',
    wrong: [
      w('Follow the brand faster, so that no buyer has time to change', 'Ran after a rival with lower cost.', 'At the price of the brand, the mill loses on each litre.', true),
      w('Cut the price below the brand, to win a larger share', 'Fought on the field where the firm is weakest.', 'With ₹ 6 more cost, each new litre adds to the loss.'),
      w('Press the oil hot as the brand does, to save some cost', 'Gave up the only thing that sets the oil apart.', 'It would still be a small mill, and now without a reason to choose it.'),
    ],
    why: 'The mill cannot be the cheapest. But it has something that some buyers value, and this can carry a higher price.',
  },
  {
    stem: 'A hotel is full every night at ₹ 1,800. The manager is praised for this. Each week forty calls from business guests, who would pay ₹ 3,200, are refused. What should the owner conclude?',
    correct: 'Too many rooms are sold too early at the low rate',
    wrong: [
      w('Nothing, as no hotel can be more than full', 'Looked only at the rooms in use.', 'Full rooms can still be sold to the wrong guests.', true),
      w('The hotel should build forty more rooms', 'Took a problem of price for one of size.', 'Some of today’s rooms could go to these guests at once.'),
      w('The rate of ₹ 3,200 is too high for this town', 'Turned the evidence round.', 'Guests ask for rooms at this rate and get none.'),
    ],
    why: 'Yield counts the rate as well as the rooms. The hotel should keep some rooms for late guests at the full rate.',
  },
  {
    stem: 'A maker of water pumps brings out a pump that lasts twice as long. It costs 15% more to make. The sales head wants to sell it at the old price, “to be fair”. Buyers cannot see the difference in the shop. What is the best advice?',
    correct: 'Ask a higher price, and prove the longer life with a long warranty',
    wrong: [
      w('Keep the old price, as buyers will notice in time', 'Gave the value away.', 'The margin falls at once, and buyers replace pumps only half as often.', true),
      w('Ask twice the price, as the pump lasts twice as long', 'Took all of the value, without proof.', 'Buyers who see no difference will not pay double.'),
      w('Stop the new pump, as it costs more than the old one', 'Looked at cost alone.', 'A cost of 15% more is small against twice the life.'),
    ],
    why: 'The pump is worth more, but buyers do not know it. A warranty makes the promise believable and supports the price.',
  },
  {
    stem: 'A ferry firm lowers its fare for everyone from ₹ 300 to ₹ 200 in the rainy season. The boats fill up. Most passengers are office workers who travel daily in any weather. What has gone wrong?',
    correct: 'It gave the low fare to people who would have paid the full one',
    wrong: [
      w('Nothing, as the boats are fuller than before', 'Took full boats for a good result.', 'Three passengers at ₹ 200 bring only as much as two at ₹ 300.', true),
      w('The fare should have been cut in the dry season', 'Changed the season and not the group.', 'Office workers travel then too.'),
      w('The fare was not lowered far enough for the season', 'Asked for more of the same.', 'A lower fare for all would lose still more from daily travellers.'),
    ],
    why: 'A fence was missing. A low fare at midday or for day trips would draw new passengers and leave the fare of daily travellers alone.',
  },
  {
    stem: 'A cable car sells 5% more tickets than places. Last month 2% did not come, and forty families were refused at the gate. The pictures went round the country. The manager says that the model is right “on average over the years”. What should be done first?',
    correct: 'Bring in the cost of a refusal, and sell fewer tickets beyond the places',
    wrong: [
      w('Trust the average, as one bad month proves nothing', 'Hid behind a long average.', 'The number of people who stay away has changed, and the harm is large.', true),
      w('Never again sell a ticket beyond the places there are', 'Went to the other extreme.', 'Some people always stay away. A small number of further tickets still pays.'),
      w('Raise the price, so that fewer families come at all', 'Used a tool that does not touch the trouble.', 'The trouble is the number of tickets, not their price.'),
    ],
    why: 'The best number balances empty places against refusals. A lost good name is a part of the cost of a refusal, so the number should come down.',
  },
  {
    stem: 'A biscuit firm is the cheapest in its region, thanks to one large oven. A rival now builds the same oven. The board wants to spend the next three years’ savings budget on advertising. What is the danger?',
    correct: 'The lead in cost will be gone, and nothing else keeps the buyers',
    wrong: [
      w('Advertising is a waste of money for a cheap product', 'Judged advertising in general.', 'It may help. The danger is what is given up for it.', true),
      w('The rival will need three years to learn to use the oven', 'Hoped for a slow rival.', 'Nothing in the case says so, and ovens are easy to run.'),
      w('The firm will have to raise its price to pay for it', 'Looked only at the budget.', 'The money comes from savings projects, not from the price.'),
    ],
    why: 'A cost leader must go on finding savings, since machines can be copied. The savings budget is the very thing that protects the firm.',
  },
  {
    stem: 'A hill town has one hotel with a hundred rooms. A travel agent offers to take 60 rooms for the whole of May at a low rate. In May the hotel is usually full at the full rate, and in June it is half empty. What should the hotel answer?',
    correct: 'No for May, but the same rate is welcome in June',
    wrong: [
      w('Yes, as a sure income is better than an unsure one', 'Preferred certainty at any price.', 'In May the rooms are as good as sold at the full rate.', true),
      w('No, as low rates spoil the name of the hotel', 'Refused without looking at the month.', 'In June the rooms would stand empty.'),
      w('Yes, if the agent takes the other 40 rooms as well', 'Made a bad offer larger.', 'More rooms at the low rate would push out more full-rate guests.'),
    ],
    why: 'The same rate is too low when it pushes out guests and good when it fills empty rooms. What counts is what the room would bring otherwise.',
  },
  {
    stem: 'A maker lowers its price to wholesalers by 8%. It expects shops to pass this on. After three months the price in the shops is the same and sales have not moved. What did the maker overlook?',
    correct: 'The traders have kept the cut as a higher margin',
    wrong: [
      w('Buyers do not react to the price of this product', 'Drew a conclusion that the facts do not allow.', 'The price that buyers see has not changed.', true),
      w('The cut should have been 16% from the start', 'Asked for more of the same.', 'A larger cut could stay with the traders as well.'),
      w('Wholesalers need more time to sell their old stock', 'Found an excuse that does not fit.', 'Three months is long, and the price in the shops shows no sign of a change.'),
    ],
    why: 'Between maker and buyer stand traders with prices of their own. A printed price, or money paid for each unit sold to a buyer, reaches the buyer better.',
  },
  {
    stem: 'A clinic has a scanner that is idle after six in the evening. It wants to offer evening scans at half the price. The day price is paid mostly by insurance firms, whose contracts say: “no patient pays less than we do”. What comes first?',
    correct: 'Settle the clause with the insurance firms before any offer',
    wrong: [
      w('Start at once, as each evening scan adds contribution', 'Looked at one scan and not at the contracts.', 'The low price could then be claimed for all scans of the day.', true),
      w('Give up the idea, as a scanner must rest at night', 'Found a reason that is not in the case.', 'Nothing says that the scanner cannot be used.'),
      w('Offer it in secret to patients who pay in cash', 'Broke a contract quietly.', 'This would be dishonest, and it would come out.'),
    ],
    why: 'The idea is sound, since the scanner is idle. But one clause could spread the low price over the whole day, and that would cost far more than evenings bring.',
  },
  {
    stem: 'A phone app for learning music has no cost for one more user. It charges ₹ 900 a year to all. Schools ask for a price for whole classes, at ₹ 150 a pupil. Hardly any pupil has the app now. Which answer is best?',
    correct: 'Accept, with accounts that open only through the school',
    wrong: [
      w('Refuse, as ₹ 150 is far below the usual price', 'Compared two prices for different groups.', 'Pupils do not buy at ₹ 900, so nothing is lost.', true),
      w('Accept, and lower the price to ₹ 150 for all', 'Gave the low price to everyone.', 'Those who pay ₹ 900 now would pay ₹ 750 less for the same thing.'),
      w('Refuse, as schools could ask for even less later', 'Feared the next step.', 'The firm can say no then. Today’s offer adds money.'),
    ],
    why: 'One more user costs nothing, and pupils are a new group. A login through the school is the fence that protects the usual price.',
  },
  {
    stem: 'A bakery wants to sell a “handmade” loaf at double the price. It comes from the same machine as the usual loaf and has a nicer bag. The marketing head says that all pricing is about feelings. What should the accountant say?',
    correct: 'The claim is false, so the price must rest on a real difference',
    wrong: [
      w('It is fine, as buyers are free not to buy the loaf', 'Excused a false claim.', 'Buyers decide on what they are told, and here they are told something untrue.', true),
      w('It is fine if the extra price is above the cost of the bag', 'Looked at contribution alone.', 'A false claim breaks the law and the trust of buyers.'),
      w('It is wrong, as a loaf should be priced at cost plus a margin', 'Gave the wrong reason.', 'A higher price is allowed. A false claim is not.'),
    ],
    why: 'A higher price for a truly better or different loaf is honest. An accountant should not put figures behind a claim that is known to be false.',
  },
  {
    stem: 'A coach line lets fares rise without limit as seats are sold. On the eve of a festival, seats went at nine times the usual fare. Income was a record. Complaints fill the papers, and the state talks about a law. What is the best step?',
    correct: 'Put a cap on the rise, and say openly how fares move',
    wrong: [
      w('Go on, as people have shown that they will pay', 'Looked at one night only.', 'Anger and a new law could cost far more than the festival brought.', true),
      w('Go back to one fare for all seats and all days', 'Threw the good away with the bad.', 'Moving fares also fill seats on weak days. The missing limit is the trouble.'),
      w('Raise the usual fare, so that the jump looks smaller', 'Hid the effect.', 'Everybody would pay more, and the jump would still be there.'),
    ],
    why: 'A cap gives up a little on a few nights and keeps the trust of passengers. Rules that people know are easier to accept.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    ways,
    factTemplate({ id: 'K13.true-yield-management', conceptId: 'c6', difficulty: 'easy', about: 'yield management', facts: YIELD, hints: ['Think of a coach that leaves at eight, full or empty.'] }),
    canSplit,
    railway,
    steps,
    sceneTemplate({ id: 'K13.advice-on-a-strategy', conceptId: 'c1', difficulty: 'complex', scenes: SCENES, hints: ['What sets this firm apart: its cost, its product, its empty places or its buyers?'] }),
    statementsTemplate({ id: 'K13.three-statements-two-prices', conceptId: 'c3', difficulty: 'complex', about: 'different prices for one product', facts: TWO, hints: ['Think about who could buy cheaply and sell on, and about marginal revenue.'] }),
    statementsTemplate({ id: 'K13.three-statements-effective-price', conceptId: 'c8', difficulty: 'complex', about: 'setting and keeping an effective price', facts: EFFECT, hints: ['Look at the maker, the trader, the buyer and the staff in turn.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K13.tf-low-cost-or-special', conceptId: 'c5', difficulty: 'medium', facts: LEADERS, hints: ['What keeps the buyer with this firm: its price or its product?'] }),
];
