/** T30 word templates: what a stock is for, the cost of a shortage, two ways of ordering, chance and share, and advice in cases. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Kind = 'lot' | 'safety' | 'season' | 'way';
const kinds = classifyTemplate<Kind>({
  id: 'T30.what-the-stock-is-for',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    lot: { label: 'Cycle stock', means: 'Cycle stock comes from buying or making a whole lot at a time. It is used up until the next lot.' },
    safety: { label: 'Safety stock', means: 'Safety stock is kept for demand or delivery times that turn out higher than the average.' },
    season: { label: 'Seasonal stock', means: 'Seasonal stock is built up on purpose for a peak or a stop that is known in advance.' },
    way: { label: 'Stock on the way', means: 'Stock on the way has been sent off and has not arrived yet.' },
  },
  ask: 'What kind of stock is this?',
  hints: ['Is it there because of the lot, because of chance, because of the calendar, or because of the distance?'],
  items: [
    item('A tea stall buys sugar in sacks of 50 kg and uses 5 kg a day. The sack in use is half full.', 'lot', 'safety', 'The sack is bought whole and used up day by day.'),
    item('A garage orders engine oil by the drum, as each order costs a delivery charge. The drum lasts for a month.', 'lot', 'season', 'The size of the order leaves some oil in store until the next one.'),
    item('A printer makes 2,000 diaries in one run, because setting up the press is dear. They are sold over six weeks.', 'lot', 'safety', 'Making a whole batch at a time leaves units in store until the next one.'),
    item('A shop takes 300 bulbs with each order. Between two deliveries, the shelf goes from full to nearly empty.', 'lot', 'way', 'It rises with each lot and falls until the next.'),
    item('A chemist keeps 40 extra strips of a fever medicine, as nobody knows how many people fall ill in a week.', 'safety', 'season', 'The strips are for weeks with more patients than usual.'),
    item('A canteen has 20 kg of rice more than it needs on average, as the supplier is sometimes two days late.', 'safety', 'lot', 'The rice covers a delay that may or may not come.'),
    item('A hotel keeps 60 spare towels for days on which more guests come than expected.', 'safety', 'lot', 'The towels are for days above the average.'),
    item('A dealer in pumps orders when 90 are left, although only 70 are sold on average until the delivery comes. What are the other 20?', 'safety', 'lot', 'They are kept for waits in which more than 70 are asked for.'),
    item('A maker of umbrellas fills its hall from January to May, to be ready for the rains.', 'season', 'lot', 'The peak in demand is known, and output alone could not meet it.'),
    item('A steel works makes 6,000 tonnes ahead, as its furnace will be relined for three weeks in August.', 'season', 'safety', 'The stop is planned, so the stock is built for a known date.'),
    item('A maker of crackers works all year, but sells nearly everything in October.', 'season', 'safety', 'Output is even and demand is not. The stock bridges the gap.'),
    item('A trader buys a year’s supply of chillies right after the harvest, as they come to market only then.', 'season', 'lot', 'Here supply has a season, and the stock carries the goods to the rest of the year.'),
    item('A refinery owns 80,000 tonnes of crude oil in two ships, which will be in port next week.', 'way', 'season', 'The oil is paid for and at sea.'),
    item('A shoe maker has 900 pairs in lorries between the works and the shops at any time.', 'way', 'lot', 'It follows from sales per day × days on the road.'),
    item('A bookseller has paid for 500 atlases. They left the printer on Monday and arrive on Friday.', 'way', 'safety', 'They are in transit, and cannot be sold today.'),
  ],
});

type System = 'point' | 'review';
const systems = pickTemplate<System>({
  id: 'T30.which-way-of-ordering',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    point: { label: 'fixed quantity', means: 'The same lot is ordered whenever the stock falls to a set level.' },
    review: { label: 'fixed period', means: 'The stock is looked at on set days, and the order fills it up.' },
  },
  asks: {
    point: 'For which goods does a **fixed-quantity** system (watch the stock, order at a set level) fit best?',
    review: 'For which goods does a **fixed-period** system (look on set days, then fill up) fit best?',
  },
  hints: ['Which goods are worth constant watching? And who orders many things together on one day?'],
  items: [
    item('Gold wire that is dear and is booked out gram by gram', 'point', 'review', 'Constant watching pays for dear goods, and it needs the smaller safety stock.'),
    item('A vital spare pump, the stock of which must never fall unseen', 'point', 'review', 'A low stock is noticed at once and not only on the next set day.'),
    item('Laptops that pass a scanner each time one leaves the store', 'point', 'review', 'The computer knows the stock after each sale, so watching costs nothing.'),
    item('Heart valves in a hospital, booked out one at a time', 'point', 'review', 'Dear and vital goods are watched all the time.'),
    item('A costly dye that a mill keeps under lock and signs for each time', 'point', 'review', 'The books show at any time how much is left.'),
    item('Bearings of high value, with a special price for lots of exactly 500', 'point', 'review', 'The lot stays the same with each order.'),
    item('Two hundred kinds of biscuits that one van brings each Tuesday', 'review', 'point', 'All kinds are ordered on one day and share a delivery.'),
    item('Bottles in a hotel bar, which the supplier counts and refills once a week', 'review', 'point', 'The visit of the supplier sets the day.'),
    item('Cheap screws and washers in open bins, which nobody books out', 'review', 'point', 'Constant watching would cost more than the goods. A look once a month will do.'),
    item('Pens, paper and folders, all bought from one dealer on the first of the month', 'review', 'point', 'One order for all goods saves ordering cost.'),
    item('Medicines in a village clinic that a boat reaches every second week', 'review', 'point', 'Goods can only come on set days.'),
    item('Cleaning goods for forty offices, checked on one round a month', 'review', 'point', 'One round finds the needs of all offices.'),
  ],
});

const SHORTAGES: Scene[] = [
  {
    stem: 'A traveller wants a bottle of water at a station. The stall has none, and the train leaves. What does the shortage cost the stall?',
    correct: 'The profit on this bottle',
    wrong: [err('The selling price of the bottle', 'Counted money that was not all profit.', 'The stall would have had to pay for the bottle first.', true), err('Nothing, as nothing was spent', 'Looked only at money paid out.', 'Profit that is missed counts as well.'), err('The cost of an urgent delivery', 'Thought of a buyer who waits.', 'This customer is gone.')],
    why: 'The sale is lost for good. Price less cost of the bottle is what the stall misses.',
  },
  {
    stem: 'A works buys its special boxes from one maker. The boxes are sold out, and the works agrees to take them a week later. What does the shortage cost the maker?',
    correct: 'Extra work, a rebate perhaps, and some goodwill',
    wrong: [err('The whole profit on the order', 'Took the sale for lost.', 'It comes a week later.', true), err('Nothing at all, as the order stays', 'Overlooked the small costs.', 'Letters, a second journey and an annoyed customer come with it.'), err('The full price of the boxes', 'Took the sale for lost, and forgot the cost.', 'The boxes will be paid for next week.')],
    why: 'This is a late sale (back order). It costs less than a lost one, but it is not free.',
  },
  {
    stem: 'A line that makes 60 cars an hour stops, as a clip worth ₹ 2 is missing. Which cost has to be compared with the cost of a larger stock of clips?',
    correct: 'The loss from the hours without output',
    wrong: [err('The ₹ 2 for each missing clip', 'Judged by the price of the part.', 'The line stops for a cheap part just as for a dear one.', true), err('The yearly cost of all clips', 'Took a cost that is there in any case.', 'It does not change with the shortage.'), err('The price of the cars on the line', 'Took the sale for lost.', 'Most of these cars are made and sold later.')],
    why: 'The cost of a shortage depends on what comes to a stop, and not on the price of the part.',
  },
  {
    stem: 'A supermarket runs out of its own brand of flour. Most customers take a dearer brand from the next shelf. What follows for the safety stock of the own brand?',
    correct: 'It may be small, as few sales are lost',
    wrong: [err('It must be large, as flour is asked for each day', 'Looked at demand alone.', 'What counts is the loss when it is missing.', true), err('It should be nil, as nobody complains', 'Went too far.', 'Some customers do leave or are annoyed.'), err('It should equal the sales of a month', 'Set a rule without a reason.', 'Safety stock follows from the spread of demand and the cost of a shortage.')],
    why: 'If something else takes its place, a shortage costs little. A small stock is then enough.',
  },
  {
    stem: 'A hospital asks how much blood of a rare group it should keep. Units that are too old are thrown away. Why is much of it kept all the same?',
    correct: 'A missing unit may cost a life',
    wrong: [err('Blood is cheap to store', 'Looked for the reason in the storage.', 'It has to be cooled and tested, and it does not keep long.', true), err('Rare groups are asked for most often', 'Turned the facts round.', 'They are asked for seldom.'), err('Units that are thrown away cost nothing', 'Overlooked the cost of one too many.', 'Each unit has been given, tested and stored.')],
    why: 'One too few is far worse than one too many. So the chance of having enough has to be very high.',
  },
  {
    stem: 'A dealer never counts how many customers leave because goods are missing. The books show high sales and low stocks. What may be hidden?',
    correct: 'Sales that were lost, as no record shows them',
    wrong: [err('Nothing, as low stocks are always good', 'Looked at one side only.', 'Low stock saves money, but may cost customers.', true), err('A stock that is larger than the books say', 'Thought of an error in the count.', 'The question is about demand that was not met.'), err('An ordering cost that is too high', 'Thought of another cost.', 'Orders leave papers. Lost sales do not.')],
    why: 'Books show what was sold, and not what was asked for. The true demand may be higher.',
  },
  {
    stem: 'A shop pays ₹ 900 for a courier when a customer waits for a part that is not in stock. The normal delivery costs nothing. The sale brings its usual profit. What did the shortage cost?',
    correct: '₹ 900',
    wrong: [err('₹ 900 and the profit on the sale', 'Counted a profit that was earned.', 'The customer waited and paid.', true), err('Only the profit on the sale', 'Took the sale for lost.', 'It took place.'), err('Nothing, as the customer is served', 'Overlooked the courier.', 'It was needed only because of the shortage.')],
    why: 'The sale is saved, and the courier is what this costs.',
  },
  {
    stem: 'A maker of wedding dresses delivers one dress two days after the wedding. The family does not have to pay for it. What is the largest cost for the maker?',
    correct: 'Its good name in the town',
    wrong: [err('The cloth of the dress', 'Looked at the material only.', 'It is a small part of the harm.', true), err('The storage of the dress for two days', 'Took holding cost for the main point.', 'Two days on a hanger cost next to nothing.'), err('The cost of the next order of cloth', 'Took a cost that comes in any case.', 'It has nothing to do with the delay.')],
    why: 'Many who hear of it will buy elsewhere. Lost goodwill is hard to measure, but it is often the largest part.',
  },
  {
    stem: 'Two goods have the same demand, cost and spread. Good A is sold with a profit of ₹ 200, good B with ₹ 20. Buyers who find none go elsewhere. Which good gets the larger safety stock?',
    correct: 'Good A, as each lost sale costs more',
    wrong: [err('Good B, as its profit has to come from many units', 'Turned the rule round.', 'A missing unit of B costs only ₹ 20.', true), err('Both the same, as the spread is the same', 'Looked at the spread only.', 'It gives the deviation. How many deviations pay depends on the loss.'), err('Neither, as stock always costs money', 'Looked at one cost only.', 'A lost sale costs money too.')],
    why: 'The more a missing unit costs, the higher the chance of having enough should be.',
  },
  {
    stem: 'A baker throws away ten loaves each evening and is proud that no customer ever leaves without bread. What should the baker ask?',
    correct: 'Whether the last loaves earn more than they cost',
    wrong: [err('How to bake more loaves', 'Went further in the same direction.', 'More loaves would be thrown away.', true), err('How to have nothing left on any evening', 'Went to the other end.', 'Then many customers would leave without bread.'), err('Whether bread is sold too dear', 'Turned to another matter.', 'The price is not the point here.')],
    why: 'Serving everybody has a price. The last loaf is sold only on the best days, and its cost is lost on all the others.',
  },
  {
    stem: 'A mail-order firm finds that of 100 buyers who are told “sold out”, 70 wait, 20 choose something else and 10 leave. How should it set the cost of a shortage?',
    correct: 'As an average over the three groups',
    wrong: [err('As the full profit on each unit', 'Took all sales for lost.', 'Only one buyer in ten leaves.', true), err('As nil, as most buyers wait', 'Left out two groups.', 'Those who leave or change count too.'), err('As the cost of the group that waits', 'Took the largest group for all.', 'A lost sale costs much more than a late one.')],
    why: 'Weigh the cost of each group with its share: a little for 70, more for 20, the whole profit for 10.',
  },
  {
    stem: 'A firm raises its safety stock step by step. The first 50 units avoid nine shortages a year, the next 50 avoid two, the next 50 avoid none that anybody noticed. What does this show?',
    correct: 'Each further unit of safety stock brings less',
    wrong: [err('Safety stock is useless', 'Drew too wide a conclusion.', 'The first 50 units helped a great deal.', true), err('Each unit of safety stock brings the same', 'Overlooked the falling figures.', 'Nine, two, none: the effect shrinks.'), err('Another 50 units would avoid nine more', 'Expected the first step to repeat itself.', 'There is hardly a shortage left to avoid.')],
    why: 'Very high demand is rare. So the last units are hardly ever needed, but they cost as much to hold as the first.',
  },
];

/** On the chance of not running out and the share of demand served. */
const CHANCE: Fact[] = [
  fact('With no safety stock, a normal demand is above the reorder point in every second wait.', 'With no safety stock, a normal demand hardly ever goes above the reorder point.', 'The average lies in the middle of the curve.'),
  fact('A chance of 95% counts waits without a shortage, and not units.', 'A chance of 95% says that 95% of all units asked for are served.', 'In a wait with a shortage, most units may still have been served.'),
  fact('The share of demand served is usually higher than the chance of not running out.', 'The share of demand served is usually lower than the chance of not running out.', 'Even in a bad cycle, only the last few units are missing.'),
  fact('The first deviation of safety stock raises the chance by far more than the third.', 'Each deviation of safety stock raises the chance by the same amount.', 'The normal curve is high near the middle and very low far out.'),
  fact('A normal demand leaves some chance of a shortage with any safety stock.', 'Three deviations of safety stock make a shortage impossible.', 'The curve gets very low, but does not end.'),
  fact('For stock, only a demand above the average is a danger, so one side of the curve counts.', 'For stock, both sides of the curve are a danger, so the chance has to be halved.', 'A demand below the average leaves goods on the shelf. It does not cause a shortage.'),
  fact('z tells how many deviations of the use in the lead time are held as safety stock.', 'z tells how many days of average use are held as safety stock.', 'Safety stock = z × standard deviation.'),
  fact('A firm that orders more often has more waits in which stock can run out.', 'A firm that orders more often has fewer waits in which stock can run out.', 'Each order has a lead time, and stock is low in each of them.'),
  fact('With large lots, a cycle with a shortage of a few units hardly lowers the share of demand served.', 'With large lots, a shortage of a few units lowers the share of demand served more than with small lots.', 'The units short are divided by a larger demand of the cycle.'),
  fact('To halve the chance of running out from 10% to 5%, about 0.37 of a deviation has to be added.', 'To halve the chance of running out from 10% to 5%, the safety stock has to be doubled.', 'z goes from about 1.28 to about 1.65.'),
  fact('With a fixed delivery time and an even demand, no safety stock is needed.', 'Even with a fixed delivery time and an even demand, safety stock is needed.', 'Safety stock is there for what cannot be foreseen. Here nothing is uncertain.'),
  fact('If the standard deviation doubles, the safety stock for the same chance doubles.', 'If the standard deviation doubles, the safety stock for the same chance grows four times.', 'z stays the same, and safety stock = z × deviation.'),
];

/** On the two systems of ordering. */
const TWO_SYSTEMS: Fact[] = [
  fact('In a fixed-quantity system, the time between two orders varies.', 'In a fixed-quantity system, the time between two orders is always the same.', 'The order goes out when the level is reached, and this happens sooner if sales are high.'),
  fact('In a fixed-period system, the quantity ordered varies.', 'In a fixed-period system, the quantity ordered is always the same.', 'Each order makes up for what was sold since the last one.'),
  fact('With the same demand and chance, a fixed-period system needs the larger safety stock.', 'With the same demand and chance, a fixed-period system needs the smaller safety stock.', 'It has to be safe for the time between two reviews as well as for the lead time.'),
  fact('A fixed-quantity system has to know the stock at all times.', 'A fixed-quantity system can do with a stock count once a month.', 'Otherwise nobody would see that the reorder level has been reached.'),
  fact('Ordering many goods together is easier with a fixed period.', 'Ordering many goods together is easier with a fixed quantity.', 'With a fixed quantity, each good reaches its level on a day of its own.'),
  fact('Both systems count goods on their way before they decide on a new order.', 'Both systems leave goods on their way out of account, as they are not in the store yet.', 'Such goods arrive before the new order does, and leaving them out would mean ordering twice.'),
  fact('In a fixed-quantity system, safety stock has to cover the lead time only.', 'In a fixed-quantity system, safety stock has to cover the time before the order as well.', 'Until the order goes out, a high demand only brings the order forward.'),
  fact('Shorter times between reviews lower the safety stock of a fixed-period system.', 'Shorter times between reviews raise the safety stock of a fixed-period system.', 'The stock has to last for fewer days until the next delivery.'),
  fact('The two-bin system is a simple form of the fixed-quantity system.', 'The two-bin system is a simple form of the fixed-period system.', 'The empty first bin gives the signal to order. The second bin covers the lead time.'),
  fact('A sudden rise in demand is noticed later in a fixed-period system.', 'A sudden rise in demand is noticed sooner in a fixed-period system.', 'Nobody looks at the stock before the next set day.'),
  fact('Dear goods are more often kept in a fixed-quantity system.', 'Dear goods are more often kept in a fixed-period system.', 'The smaller safety stock saves more than the watching costs.'),
  fact('Scanners at the till make a fixed-quantity system cheap to run.', 'Scanners at the till make a fixed-quantity system impossible.', 'The computer knows the stock after each sale.'),
];

/** On the order at a review. */
const AT_REVIEW: Fact[] = [
  fact('At a review, the order has to cover the time to the next review and the lead time.', 'At a review, the order has to cover the lead time only.', 'What is ordered at the next review arrives only after both have passed.'),
  fact('Stock in hand lowers the order at a review unit by unit.', 'Stock in hand has no effect on the order at a review.', 'The order fills the stock up to a set level.'),
  fact('An order at a review takes off the goods that are still on their way.', 'An order at a review leaves goods on their way out of account.', 'They will be there before the new goods come.'),
  fact('With weekly sales of 50 and a review every four weeks, the average order is 200.', 'With weekly sales of 50, a review every four weeks and a lead time of one week, the average order is 250.', 'Each order replaces the sales since the last one. The lead time changes the level, but not the order.'),
  fact('The average stock with reviews is half of an average order, plus the safety stock.', 'The average stock with reviews is half of the level up to which the stock is filled.', 'The level also covers goods that are used up before the order arrives.'),
  fact('If the stock and goods on order are above the level, nothing is ordered at the review.', 'At each review something has to be ordered, even if there is plenty.', 'The next review will look again.'),
  fact('With a review every 5 days and a lead time of 4, the deviation of a day is multiplied by 3.', 'With a review every 5 days and a lead time of 4, the deviation of a day is multiplied by 9.', 'The root of 5 + 4 days is 3.'),
  fact('More days between reviews mean larger orders and fewer of them.', 'More days between reviews mean larger orders and more of them.', 'The same demand is covered by fewer deliveries.'),
  fact('With no variation in demand, the safety stock of a review system would be nil.', 'With no variation in demand, a review system would still need safety stock for the days between reviews.', 'The needs of all these days would be known.'),
  fact('A review system may let a shop order all goods of one supplier on one day.', 'A review system forces a shop to order each good on a day of its own.', 'This saves journeys and paperwork.'),
  fact('If sales were high since the last review, the next order is larger.', 'If sales were high since the last review, the next order is smaller.', 'Less is left, so more is needed to reach the level.'),
  fact('A longer lead time raises the level up to which the stock is filled.', 'A longer lead time leaves the level up to which the stock is filled unchanged.', 'More days have to be covered, on average and with safety.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A store sets its reorder point at the average sales of the lead time. The manager wonders why it runs out in every second month, with one order a month. What is the answer?',
    correct: 'Half of all waits bring sales above the average',
    wrong: [err('The supplier must be late each second time', 'Looked for the fault outside.', 'Even with deliveries on time, sales go above the average.', true), err('The orders are too small', 'Mixed up lot and reorder point.', 'A larger lot changes how often one waits, and not what happens in a wait.'), err('The average has been worked out wrongly', 'Doubted the arithmetic.', 'A right average leaves half of the cases above it.')],
    why: 'There is no safety stock. The average is the middle, and not the upper end.',
  },
  {
    stem: 'A buyer finds a daily deviation of 10 units and a lead time of 9 days, and holds 1.65 × 90 units. What do you say?',
    correct: 'The deviation of nine days is 30 and not 90',
    wrong: [err('Right, as nine days are nine times as uncertain', 'Added deviations.', 'Good and bad days partly cancel out.', true), err('The deviation stays at 10 for any time', 'Left the days out.', 'More days bring more variation.'), err('z has to be multiplied by nine too', 'Counted the days twice.', 'z depends on the chance only.')],
    why: 'The variances are added: 9 × 100 = 900. The root of it is 30, so 1.65 × 30, or about 50 units, are enough.',
  },
  {
    stem: 'A supplier offers a lead time of 4 days instead of 16, at a slightly higher price. What does the buyer gain in stock?',
    correct: 'Half of the safety stock can go',
    wrong: [err('Three quarters of the safety stock can go', 'Cut it in line with the days.', 'The root of 4 ÷ 16 is a half.', true), err('Nothing, as the lot stays the same', 'Looked at the cycle stock only.', 'Safety stock depends on the lead time.'), err('Half of the cycle stock can go', 'Mixed up two kinds of stock.', 'The lot does not depend on the lead time.')],
    why: 'The deviation falls from 4 to 2 times that of a day. This saving has to be set against the higher price.',
  },
  {
    stem: 'A price list gives ₹ 48 from 1,000 units on. With ₹ 48, the economic lot is 700. A clerk orders 700 and expects to pay ₹ 48. What is wrong?',
    correct: 'For 700 units, the higher price has to be paid',
    wrong: [err('Nothing, as the formula gives 700', 'Trusted the formula alone.', 'It does not know from which lot on a price is given.', true), err('The clerk should order as little as possible', 'Went in the wrong direction.', 'Small lots are at the higher price.'), err('At ₹ 48, the economic lot is always 1,000', 'Mixed up limit and economic lot.', '1,000 is the smallest lot at this price, and not the result of the formula.')],
    why: 'At ₹ 48, 1,000 is the smallest possible lot, and the cheapest one at this price. Compare it with the best lot at the higher price.',
  },
  {
    stem: 'For a lower price from 5,000 units on, a firm would have to buy the need of three years. The goods are phone covers. What speaks against it, besides the holding cost?',
    correct: 'Covers for old phones will find no buyers',
    wrong: [err('The ordering cost would rise', 'Turned the effect round.', 'Fewer orders cost less.', true), err('The price per unit would rise later', 'Guessed at the future.', 'If so, this would speak for a large lot.'), err('Nothing, if the sum of the three costs is lower', 'Trusted the formula alone.', 'It takes for granted that all units can be sold.')],
    why: 'The formula supposes that demand goes on. For goods of fashion or technique, a stock for years may lose its value.',
  },
  {
    stem: 'A florist loses ₹ 60 for each rose bunch too few and ₹ 20 for each one too many. Average demand is 100. The florist buys 100. What do you advise?',
    correct: 'To buy more than 100',
    wrong: [err('To buy fewer than 100', 'Turned the ratio round.', 'A missing bunch costs three times as much as one left over.', true), err('To stay with 100, the average', 'Took the average for the best order.', 'It would be best only if both losses were the same, with an even spread to both sides.'), err('To buy as many as the best day ever sold', 'Went too far.', 'Most of the last bunches would be thrown away.')],
    why: 'The critical ratio is 60 ÷ 80 = 75%. The stock should be enough on three days out of four, and with 100 it is enough on only about two.',
  },
  {
    stem: 'A shop buys kites for one festival. Kites left over can be sold next year at the full price, with small storage cost. How does this change the order?',
    correct: 'It should be larger, as a kite left over costs little',
    wrong: [err('It should be smaller, as kites will be left', 'Took each kite left over for a loss.', 'Next year, it brings the full price.', true), err('It stays the same, as demand has not changed', 'Looked at demand only.', 'The loss for one too many has changed.'), err('No kites need to be bought at all this year', 'Drew a strange conclusion.', 'The profit of this year would be lost.')],
    why: 'The loss for one too many falls to the storage cost. So the critical ratio comes close to 100%.',
  },
  {
    stem: 'A chain keeps the same safety stock of 20 for each of its 4,000 goods. What do you advise?',
    correct: 'To set it by the spread and lead time of each good',
    wrong: [err('To raise it to 40 for all goods', 'Kept one figure for all.', 'For some goods, 20 are far too many, for others too few.', true), err('To drop it for all goods', 'Went to the other end.', 'Every second wait would end in a shortage.'), err('To set it in line with the price of each good', 'Chose the wrong measure.', 'A dear good may have an even demand.')],
    why: 'Safety stock = z × deviation over the lead time. z may differ too, by the loss that a shortage brings.',
  },
  {
    stem: 'A buyer sums up the method for falling prices like this: work out the economic lot at the lowest price, and if it is too small, forget this price. What is missing?',
    correct: 'The smallest lot at this price has to be tested',
    wrong: [err('Nothing, as such a lot is not possible', 'Dropped the price too early.', 'The lot can be raised until it is possible.', true), err('All lots at this price have to be tested', 'Asked for too much.', 'Beyond the economic lot, cost rises. So the smallest possible lot is the best there.'), err('The highest price has to be tested first', 'Changed the order without need.', 'One starts with the lowest price.')],
    why: 'Go up to the limit and work out the total cost. The lower price often makes up for the larger stock.',
  },
  {
    stem: 'A firm changes from daily watching to a review each month, and keeps its safety stock. Three months later, shortages have grown. Why?',
    correct: 'The stock now has to be safe for a longer time',
    wrong: [err('Fewer orders mean fewer goods in a year', 'Mixed up number and size of orders.', 'Each order is larger.', true), err('Suppliers deliver more slowly to such firms', 'Looked for the fault outside.', 'The lead time is the same as before.'), err('Demand rises if nobody watches it', 'Took chance for a cause.', 'Demand does not know how the store is run.')],
    why: 'Before, only the lead time was uncertain. Now the days between two reviews come on top, so more safety stock is needed.',
  },
  {
    stem: 'A works wants a chance of 100% of never running out. Demand follows the normal curve. What do you tell the management?',
    correct: 'No stock gives 100%, and each step closer is dearer',
    wrong: [err('Three deviations give exactly 100%', 'Took a rule of thumb to the letter.', 'About 1 wait in 740 is still above this level.', true), err('The reorder point has to be doubled', 'Set a rule without a reason.', 'How many deviations this is depends on the good.'), err('A larger lot gives 100%', 'Mixed up lot and safety stock.', 'The danger lies in the lead time.')],
    why: 'From 90% to 95% takes 0.37 deviations, and from 99% to 99.9% about 0.76. Choose the chance by comparing costs.',
  },
  {
    stem: 'Two shops of a chain each hold a safety stock of 50 for the same good. Their demands do not depend on each other. If both are served from one common store, how much is needed there for the same chance?',
    correct: 'About 71, less than both together',
    wrong: [err('100, as nothing is lost by joining', 'Added the two safety stocks.', 'Deviations are not added, but variances are.', true), err('50, as one shop is as large as the other', 'Forgot the second shop.', 'The common store faces the demand of both.'), err('200, as the store has more to do', 'Raised it without a reason.', 'High demand in one shop is often offset by the other.')],
    why: '√(50² + 50²) is about 71. This is the same rule as for several days: chance partly cancels out.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    kinds,
    systems,
    sceneTemplate({ id: 'T30.what-a-shortage-costs', conceptId: 'c1', difficulty: 'easy', scenes: SHORTAGES, hints: ['What would have happened with enough stock, and what happens now?'] }),
    factTemplate({ id: 'T30.true-chance-and-share', conceptId: 'c4', difficulty: 'medium', about: 'safety stock and the chance of running out', facts: CHANCE, hints: ['Does the figure count waits or units? Think of the shape of the normal curve.'] }),
    statementsTemplate({ id: 'T30.three-statements-two-systems', conceptId: 'c5', difficulty: 'complex', about: 'ordering by fixed quantity or by fixed period', facts: TWO_SYSTEMS, hints: ['What is fixed in each system, and what varies?'] }),
    sceneTemplate({ id: 'T30.advice-on-stock', conceptId: 'c3', difficulty: 'complex', scenes: ADVICE, hints: ['Which cost, which span of time or which limit has been overlooked?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T30.tf-order-at-a-review', conceptId: 'c6', difficulty: 'medium', facts: AT_REVIEW, hints: ['When will the goods of the next review arrive?'] }) as unknown as Template,
];
