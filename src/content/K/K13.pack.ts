/**
 * K13 Pricing strategies: the topic pack. Strategies that start from cost, rivals, demand or the product;
 * a high or a low first price; two prices for one product; the trade chain; standing apart or being the
 * cheapest; yield management for places that perish; and the steps to an effective price.
 */
import { formatRupees as r } from '@/engine/math/money';
import { bestPrice, contributionAt, unitsAt, type LinearDemand } from '@/engine/strategic/linearDemand';
import { expectedFrom, overbookingCost } from '@/engine/strategic/seats';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K13';

const concepts: Concept[] = [
  { id: 'c1', title: 'Choosing a pricing strategy', oneLiner: 'Start from what sets the firm apart: its cost, its product, its buyers or its empty places.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'A high or a low first price', oneLiner: 'Add up all years, and ask what each price does to rivals.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Two prices for one product', oneLiner: 'The groups must differ, be told apart, and be unable to sell to each other.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Prices through the trade chain', oneLiner: 'A mark-up is taken on cost, a margin on the selling price. Work forward or back, trader by trader.', links: ['c1', 'c8'] },
  { id: 'c5', title: 'Standing apart or being the cheapest', oneLiner: 'A special product must earn more than it costs. A low-cost firm must keep finding savings.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Yield management', oneLiner: 'Sell each place that will perish to the right buyer, at the right time and price.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Overbooking and moving fares', oneLiner: 'Weigh empty places against people refused, and let fares move within limits.', links: ['c6'] },
  { id: 'c8', title: 'Steps to an effective price', oneLiner: 'A price that suits maker, trader and buyer is worked out in steps, and then looked at again.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked examples

/** Shefali Appliances: water heaters at a marginal cost of 4,000, sold at home and abroad. */
export const HEATER = 4000;
export const HOME: LinearDemand = { top: 10_000, perRupee: 1 };
export const ABROAD: LinearDemand = { top: 7000, perRupee: 2 };
export const marketRow = (home: number, abroad: number) => {
  const [q1, q2] = [unitsAt(HOME, home), unitsAt(ABROAD, abroad)];
  return { home, abroad, q1, q2, c1: contributionAt(HOME, q1, HEATER), c2: contributionAt(ABROAD, q2, HEATER) };
};
export const ONE_PRICE = marketRow(6000, 6000);
export const TWO_PRICES = marketRow(bestPrice(HOME, HEATER), bestPrice(ABROAD, HEATER));

/** Parijat Coaches: 40 berths, an early fare of 900 and a late fare of 1,500, with a cost of 100 for each passenger. */
export const COACH = { berths: 40, low: 800, full: 1400, chances: [0.95, 0.85, 0.7, 0.55, 0.3] } as const;
export const BLOCKS = COACH.chances.map((chance) => ({ places: 5, chance }));
export const KEPT = [0, 5, 10, 15, 20, 25].map((kept) => ({ kept, worth: Math.round(expectedFrom(BLOCKS, COACH.berths, kept, COACH.low, COACH.full)) }));
export const NO_SHOWS = [0.2, 0.3, 0.3, 0.2] as const;
export const REFUSED = 2100;
export const OVER = [0, 1, 2, 3].map((x) => Math.round(overbookingCost(NO_SHOWS, x, COACH.full, REFUSED)));

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Freight now adds ₹ 400 to each water heater that Shefali Appliances sells abroad. What is the best price abroad?',
    conventions: ['Demand abroad is P = 7,000 − Q ÷ 2. The marginal cost at home is ₹ 4,000.'],
    hints: ['Which cost does one more heater sold abroad bring?'],
    working: '7,000 − 2Q ÷ 2 = 4,400, so Q = 2,600. P = 7,000 − 2,600 ÷ 2 = ₹ 5,700.',
    explanation: '₹ 5,700, halfway between ₹ 4,400 and ₹ 7,000. The price at home stays at ₹ 7,000.',
    choices: [
      ['₹ 5,900, as all the freight is added', 'Passed on the whole freight.', 'With a straight demand line, half of a rise in cost goes into the price.', 'key'],
      ['₹ 5,500, as demand has not moved', 'Left out the freight.', 'It is a cost of each heater sold abroad.'],
      '₹ 5,700, as half of the freight is added',
      ['₹ 7,400, the home price with freight', 'Built the price on the one at home.', 'Buyers abroad have a demand of their own, and none would pay this.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Before a festival, Parijat Coaches raises its late fare to ₹ 1,700. The chances of selling late stay the same. How many of the 40 berths should be kept for late passengers?',
    conventions: ['The early fare is ₹ 900, and a passenger costs ₹ 100. The chances for the five blocks of 5 berths are 95%, 85%, 70%, 55% and 30%.'],
    hints: ['What does each kind of passenger leave after the ₹ 100?'],
    working: 'Early: ₹ 800. Late: ₹ 1,600. A block is kept if its chance is above ₹ 800 ÷ ₹ 1,600 = 50%. Four blocks are.',
    explanation: '20 berths. A higher late fare makes it worth waiting even for the fourth block, with its 55%.',
    choices: [
      ['15 berths, as before', 'Kept the old limit of 57.1%.', 'A higher late fare lowers the chance that is needed.', 'key'],
      '20 berths, as four blocks pass 50%',
      ['25 berths, as late fares are higher', 'Kept the last block too.', 'A chance of 30% on ₹ 1,600 is worth ₹ 480, less than a sure ₹ 800.'],
      ['40 berths, as ₹ 1,700 is the best fare', 'Looked at the fare and not at the chance.', 'Most of these berths would travel empty.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A strategy says where the price starts**',
      'The topic “Pricing decisions” finds the best price for given figures. A strategy comes before that. It says how the firm wants to win and keep its buyers, and the price has to fit this.',
      '',
      '- **From cost.** Cost-plus adds a percentage to full cost. It suits large contracts and services with no market price. First find the price at which the firm breaks even, then add what the risk calls for. A **mark-up** on the buying price does the same in trade: low for goods that sell daily, higher for slow ones.',
      '- **From rivals.** The firm matches the market leader, or stays a little above if its service or warranty is better. If its own cost is higher, following the leader is dangerous.',
      '- **From demand.** A high first price (**skimming**), a low one (**penetration**), or different prices for different groups.',
      '- **From the product or the chain.** Offer something special and ask more, or be the cheapest maker.',
      '- **From places that perish.** Seats, rooms and berths are sold at prices that move with demand.',
      '',
      'How a high or low start works out over all years is shown in the topic “Product life cycle costing”. Here, look at **rivals** as well. A high price draws them in. A price just low enough to keep them out is called a **limit price**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which strategy, and what can go wrong',
      head: ['Strategy', 'Suits', 'Risk'],
      rows: [
        ['Cost-plus', 'Contracts, repairs, one-off work', 'Takes no notice of rivals or of the worth to buyers'],
        ['Following the leader', 'Goods that are all alike', 'The leader’s cost may be lower'],
        ['Skimming', 'New products that are hard to copy', 'High profit draws rivals in'],
        ['Penetration', 'Large markets with buyers who watch the price', 'Losses at first, and a price that is hard to raise'],
        ['Two prices for one product', 'Groups that can be kept apart', 'Buyers sell on, or feel treated unfairly'],
        ['Product differentiation', 'Real gains in quality, features or service', 'Buyers do not pay enough for the extra cost'],
        ['Cost leadership', 'Large volume and plain products', 'Copied machines, low loyalty, a name for poor quality'],
        ['Yield management', 'Fixed places that perish', 'Regular guests and staff feel pushed aside'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: two markets, two prices',
    md: [
      'Shefali Appliances makes water heaters at a marginal cost of ₹ 4,000 and has idle capacity. Demand at home is P = 10,000 − Q. Abroad it is P = 7,000 − Q ÷ 2. One price for both markets would be best at ₹ 6,000.',
      '',
      '**Take each market by itself.** Set its marginal revenue equal to marginal cost:',
      '- Home: 10,000 − 2Q = 4,000, so Q = 3,000 and the price is **₹ 7,000**.',
      '- Abroad: 7,000 − 2Q ÷ 2 = 4,000, so Q = 3,000 and the price is **₹ 5,500**.',
      '',
      `Contribution goes up from ${r(ONE_PRICE.c1 + ONE_PRICE.c2)} to ${r(TWO_PRICES.c1 + TWO_PRICES.c2)}, though the same 6,000 heaters are sold. They have only gone to other buyers.`,
      '',
      '**Three conditions.** The groups must react to price in different ways. The firm must be able to tell them apart. And the cheap buyers must not be able to sell to the others: if freight back were less than ₹ 1,500, traders would bring heaters home.',
      'If the plant could make only 4,000 heaters, marginal revenue should still be the same in both markets, but higher than ₹ 4,000.',
    ].join('\n'),
    table: {
      caption: 'One price against two prices',
      head: ['Market', 'Units at one price', 'Contribution (₹)', 'Units at two prices', 'Contribution (₹)'],
      rows: [
        ['Home', n(ONE_PRICE.q1), n(ONE_PRICE.c1), n(TWO_PRICES.q1), n(TWO_PRICES.c1)],
        ['Abroad', n(ONE_PRICE.q2), n(ONE_PRICE.c2), n(TWO_PRICES.q2), n(TWO_PRICES.c2)],
        ['**Together**', `**${n(ONE_PRICE.q1 + ONE_PRICE.q2)}**`, `**${n(ONE_PRICE.c1 + ONE_PRICE.c2)}**`, `**${n(TWO_PRICES.q1 + TWO_PRICES.q2)}**`, `**${n(TWO_PRICES.c1 + TWO_PRICES.c2)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: which berths to keep',
    md: [
      'A night coach of Parijat Coaches has 40 berths. Holiday makers book weeks ahead at ₹ 900 and would take all of them. Business people come late and pay ₹ 1,500. A passenger costs ₹ 100 for water and a sheet. So an early passenger leaves ₹ 800 and a late one ₹ 1,400.',
      '',
      '**Keep a berth only while chance × ₹ 1,400 is above ₹ 800**, that is, while the chance is above 57.1%. This is **Littlewood’s rule**. The five blocks of 5 berths have chances of 95%, 85%, 70%, 55% and 30% of being wanted late. So keep 15 berths and sell 25 early.',
      '',
      '**Overbooking.** Some who book never come. Say that nobody, 1, 2 or 3 people stay away with chances of 20%, 30%, 30% and 20%. People pay when they board, and a berth that is free in time can still go to a late passenger. So an empty berth loses ₹ 1,400. A person refused costs ₹ 2,100 for a taxi and a gift.',
      `With no further ticket, the expected cost is ₹ 1,400 × (30% × 1 + 30% × 2 + 20% × 3) = ${r(OVER[0] as number)} a trip. With one, two and three further tickets it is ${r(OVER[1] as number)}, ${r(OVER[2] as number)} and ${r(OVER[3] as number)}. So sell **one** more ticket than there are berths, though 1.5 people stay away on average.`,
    ].join('\n'),
    table: {
      caption: 'Expected contribution of a trip',
      head: ['Berths kept', 'Sold early', 'Expected contribution (₹)'],
      rows: KEPT.map((x) => [String(x.kept), String(COACH.berths - x.kept), x.kept === 15 ? `**${n(x.worth)}**` : n(x.worth)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When yield management fits, and what makes it hard**',
      'Ask six questions. Is capacity fixed? Do places perish? Does one more buyer cost little? Do buyers react to price? Can they be put into groups? Can places be booked ahead? Six times yes means that it fits.',
      'The work has four parts: **find the groups** and put fences between them, **forecast** demand and set prices, **share out** the places, and **overbook** with care. Programs do the sums. One method, expectation maximisation (the **EM algorithm**), estimates demand even for days on which places ran out and buyers were turned away unseen.',
      '',
      '- **Measuring.** Use of rooms and yield also depend on rivals. Compare instead with the most that was possible that night: the **opportunity model**.',
      '- **Loyalty.** A regular guest who finds that a stranger paid less may not come again.',
      '- **Staff.** Pay for each booking makes staff take cheap groups. And a system that decides everything takes the interest out of the work.',
      '',
      '**Railways** use the same tools. Reservation against cancellation (RAC) is a planned overbooking: people travel sitting until a berth is free. A waiting list promises nothing. An automatic upgrade fills an empty berth in a better class and frees a cheaper one. Other tools are short-notice quotas, slack-season fares, clone trains, add-on revenue from food and advertisements, and fares that surge up to a cap.',
      'Compare the **whole** cost of a trip when you price against another way to travel. A night train at ₹ 2,400 saves a hotel at ₹ 2,000. So it can stand against a flight at up to ₹ 4,400, if time does not matter.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Eight steps to an effective price',
    steps: [
      { title: 'Read the accounts', md: 'An effective price suits the maker, the trader and the buyer. Start from what sales and capital earn now.' },
      { title: 'Study cost behaviour', md: 'Separate variable, fixed and stepped cost.' },
      { title: 'Find the profit gap', md: 'Profit wanted less profit at present prices. Say ₹ 60 lakh wanted, ₹ 42 lakh earned: the gap is ₹ 18 lakh.' },
      { title: 'Plan cost reduction', md: 'Close as much of the gap as you can without asking buyers.' },
      { title: 'List feasible prices', md: 'Work out the price needed at several levels of capacity, such as 60%, 75% and 90%.' },
      { title: 'Choose the effective price', md: 'Go through the trade chain. Buyers pay ₹ 7,200, and the shop keeps a margin of 25% of that. It pays ₹ 5,400. The wholesaler adds a mark-up of 8% on cost. So the maker gets ₹ 5,400 ÷ 1.08 = **₹ 5,000**. Does every one of them earn enough?' },
      { title: 'Control costs', md: 'The price holds only while cost stays at the level it rests on.' },
      { title: 'Review and reset', md: 'Look again on fixed dates, not only when sales fall.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why not simply be a little better and a little cheaper than everyone?**',
      'It sounds safe, but the two pull in different directions. Better service, more models and fine material cost money. The lowest cost needs plain products, large runs and a hard look at each rupee. A firm that tries a little of both is often beaten on price by one rival and on quality by another.',
      'So choose first, then let the price follow. A special product with a price as low as others gives money away. A plain product at a high price stays on the shelf.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'When does cost-plus pricing fit?', 'Contracts, repairs and one-off work that have no market price.', 'A bridge, a film set, a repair of old machines.', 'Using it where rivals sell the same thing.'),
  card('c1', 'Danger of following the market leader', 'The leader may have lower cost. The same price can then mean a loss.', 'Cost ₹ 6 a litre above the leader’s.', 'Matching every price cut.'),
  card('c2', 'Limit price', 'A price low enough to keep new rivals out of the market.', '₹ 1,050 in place of ₹ 1,250, and no rival comes.', 'Judging it by the first year alone.'),
  card('c2', 'Low first price: test before you choose it', 'Units needed in later years = (contribution of the high price − first year at the low price) ÷ low contribution per unit.', 'Then ask if the plant and the market allow so many.', 'Comparing sales values.'),
  card('c3', 'Three conditions for two prices', 'The groups react to price differently, can be told apart, and cannot sell to each other.', 'Morning and evening guests of a swimming hall.', 'Forgetting that goods can be sold on.'),
  card('c3', 'Best prices in two markets with enough capacity', 'In each market: marginal revenue = marginal cost of selling there.', 'Heaters: ₹ 7,000 at home, ₹ 5,500 abroad.', 'Adding freight to the home price.'),
  card('c3', 'Two markets and short capacity', 'Share out the units so that marginal revenue is the same in both.', 'If home brings ₹ 5,000 for one more and abroad ₹ 4,600, move units home.', 'Making the prices equal.'),
  card('c4', 'Mark-up and margin', 'Mark-up: percentage of cost. Margin: percentage of the selling price.', 'Buy at ₹ 5,400, sell at ₹ 7,200: mark-up 33⅓%, margin 25%.', 'Adding the margin to the cost.'),
  card('c4', 'From the shop price back to the maker', 'Shop price × (1 − margin) ÷ (1 + mark-up of the wholesaler).', '₹ 7,200 × 0.75 ÷ 1.08 = ₹ 5,000.', 'Taking the mark-up off by multiplying.'),
  card('c5', 'Least extra price for a better version', '(Old contribution + new fixed cost) ÷ buyers who stay − old contribution per unit + extra cost per unit.', '₹ 250 − ₹ 120 + ₹ 45 = ₹ 175.', 'Asking only for the extra cost.'),
  card('c5', 'Risks of cost leadership', 'Low loyalty, a name for poor quality, and rivals who copy the machines.', 'A rival buys the same large oven.', 'Stopping the search for savings.'),
  card('c5', 'Esteem value', 'What buyers pay for the pride of owning a product, beyond its use.', 'Single-garden tea in a signed tin.', 'Taking it for a part of cost.'),
  card('c6', 'Six signs that yield management fits', 'Fixed capacity, places that perish, low marginal cost, buyers who react to price, separate groups, advance booking.', 'Night coach, hotel, cinema.', 'Using it for goods that can be stored.'),
  card('c6', 'Littlewood’s rule', 'Keep a place while chance × contribution at the full price is above contribution at the low price.', '₹ 800 ÷ ₹ 1,400: keep while the chance is above 57.1%.', 'Comparing the fares without the cost of a passenger.'),
  card('c6', 'Yield of a night or a trip', 'What was earned ÷ what every place at the full price would bring.', '₹ 76,500 ÷ ₹ 1,50,000 = 51%.', 'Giving the share of places in use.'),
  card('c6', 'Lowest rate for a group booking', 'Cost of a place + contribution of the guests pushed out ÷ places of the group.', 'Only guests who would really have come count.', 'Asking the full rate for places that would be empty.'),
  card('c7', 'How far to overbook', 'Compare the expected cost of empty places and refusals for 0, 1, 2 … further tickets.', 'Coach: ₹ 2,100, ₹ 1,400, ₹ 1,750, ₹ 3,150: sell one more.', 'Selling as many more as stay away on average.'),
  card('c7', 'RAC and waiting list', 'RAC: a planned overbooking, and the person travels. Waiting list: a hope without a promise.', 'RAC passengers sit until a berth is free.', 'Taking the two for the same thing.'),
  card('c8', 'Profit gap', 'Profit wanted − profit at present prices.', '₹ 60 lakh − ₹ 42 lakh = ₹ 18 lakh.', 'Closing all of it by the price.'),
  card('c8', 'Effective price', 'A price that the maker, the trader and the buyer can all accept.', '₹ 7,200 in the shop, ₹ 5,000 to the maker.', 'Looking at the maker alone.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A firm sells in two towns and can make no more units. One more unit would bring ₹ 70 of marginal revenue in Town A, where the price is ₹ 110. In Town B it would bring ₹ 85, and the price there is ₹ 95. What should the firm do?',
    hints: ['What does the firm gain by moving one unit from one town to the other?'],
    working: 'A unit taken from Town A loses ₹ 70. In Town B it brings ₹ 85. The gain is ₹ 15.',
    explanation: 'Move units to Town B until marginal revenue is the same in both towns. The price in A goes up a little, and that in B comes down.',
    choices: [
      ['Move units to Town A, where the price is higher', 'Looked at the price.', 'To sell one more in A, the price of all others there must come down, so it brings only ₹ 70.', 'key'],
      ['Charge ₹ 102.50 in both towns, to be fair', 'Made the prices equal.', 'What should be equal is marginal revenue.'],
      ['Leave things as they are, as nothing more can be made', 'Took short capacity for a reason to do nothing.', 'The same units can still go to better places.'],
      'Move units to Town B, where one more brings more',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A shop buys a clock at ₹ 600 and sells it at ₹ 800. What are its mark-up on cost and its margin on the selling price?',
    hints: ['The same ₹ 200 is compared with two different figures.'],
    working: '₹ 200 ÷ ₹ 600 = 33⅓%. ₹ 200 ÷ ₹ 800 = 25%.',
    explanation: 'Mark-up 33⅓%, margin 25%. The mark-up is always the larger of the two.',
    choices: [
      ['Mark-up 25%, margin 33⅓%', 'Exchanged the two.', 'The mark-up is taken on cost, which is the smaller base.', 'key'],
      ['Both 25%', 'Used the selling price for both.', 'A mark-up is taken on cost.'],
      ['Both 33⅓%', 'Used the cost for both.', 'A margin is taken on the selling price.'],
      'Mark-up 33⅓%, margin 25%',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm makes the cheapest buckets in its state. It plans a costly set of twenty colours “to stand apart”. Buyers are builders, who use the buckets for cement. What is the best comment?',
    hints: ['Who buys, and what do they care about?'],
    working: 'Builders do not pay for colours, and twenty colours mean short runs and more stock. Cost goes up and the price does not.',
    explanation: 'The plan weakens the firm’s real strength, its low cost, for something its buyers do not value.',
    choices: [
      ['It is right, as every product should stand apart', 'Took a slogan for a rule.', 'It only pays if buyers value the difference.', 'key'],
      ['It is right, if the colours cost less than ₹ 1 a bucket', 'Looked at the cost of colour alone.', 'Short runs and stock cost far more than the colour.'],
      'It raises cost for something these buyers do not value',
      ['It is wrong, as a cost leader may not change its product', 'Gave the wrong reason.', 'A change that saves cost or that buyers value would be fine.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'On average 3 of the people who booked a boat trip do not come. A refusal costs far more than an empty seat. How many further tickets should be sold?',
    hints: ['Which of the two mistakes hurts more?'],
    working: 'With 3 further tickets, about half of the trips would see refusals. As these are the dearer mistake, stay on the safe side.',
    explanation: 'Fewer than 3. If empty seats were the dearer mistake, it would be more than 3.',
    choices: [
      ['Just 3, the average number', 'Balanced the people and not the costs.', 'The average would be about right only if both mistakes cost the same.', 'key'],
      'Fewer than 3',
      ['More than 3', 'Went the wrong way.', 'This would lead to more of the dearer mistake.'],
      ['None in any case', 'Gave up all of the gain.', 'Some further tickets hardly ever lead to a refusal.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A pump maker needs ₹ 12 lakh more profit. It sells 20,000 pumps a year. Better buying can save ₹ 35 a pump. The rest is to come from the price, and no buyer is expected to leave for so small a rise. By how much must the price go up?',
    hints: ['Close the gap by lower cost first.'],
    working: '20,000 × ₹ 35 = ₹ 7,00,000. ₹ 12,00,000 − ₹ 7,00,000 = ₹ 5,00,000. ₹ 5,00,000 ÷ 20,000 = ₹ 25.',
    explanation: '₹ 25 a pump. The firm should check soon after whether buyers have really stayed.',
    choices: [
      ['₹ 60', 'Closed the whole gap by the price.', 'Savings of ₹ 7,00,000 come first.', 'key'],
      '₹ 25',
      ['₹ 35', 'Gave the saving in place of the rise.', 'The saving closes a part of the gap. The rise has to close the rest.'],
      ['₹ 95', 'Added the saving to the need.', 'A saving makes the rise smaller.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: strategies and what they rest on'),
  cardsLevel(T, 2, 'Cards: strategies, chains and berths'),
  questionLevel(T, 3, 'recognition', 'Which strategy, which step', 10, 0.8, {
    templateIds: ['K13.strategy-at-work', 'K13.true-yield-management', 'K13.match-measure-and-meaning', 'K13.match-step-and-result', 'K13.tf-low-cost-or-special'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K13.shop-price-through-the-chain', 'K13.yield-of-a-night', 'K13.fare-that-rises-with-sales'],
  }),
  questionLevel(T, 5, 'guided', 'Chains, markets and premiums', 8, 0.7, {
    templateIds: ['K13.cost-allowed-by-the-shop-price', 'K13.best-price-in-a-second-market', 'K13.least-premium-for-a-better-version', 'K13.units-for-the-low-price-to-catch-up'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Prices, groups and places', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 7, 'complex', 'Rivals, two prices and berths', 10, 0.7, {
    templateIds: ['K13.gain-from-a-price-that-keeps-rivals-out', 'K13.gain-from-two-prices', 'K13.places-to-sell-at-the-low-price', 'K13.how-far-to-overbook'],
    handwrittenIds: hwIds(T, 1, 5),
  }),
  questionLevel(T, 8, 'complex', 'Advice on a strategy', 10, 0.7, { templateIds: ['K13.advice-on-a-strategy', 'K13.three-statements-two-prices', 'K13.three-statements-effective-price'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 200 }),
];

const glossary = [
  { term: 'Skimming', definition: 'Starting with a high price for eager buyers and lowering it later.' },
  { term: 'Penetration price', definition: 'A low first price that is meant to win a large share of the market soon.' },
  { term: 'Limit price', definition: 'A price low enough to keep new rivals from entering a market.' },
  { term: 'Mark-up', definition: 'What a trader adds to the buying price, as a percentage of that price.' },
  { term: 'Margin', definition: 'What a trader keeps of the selling price, as a percentage of the selling price.' },
  { term: 'Product differentiation', definition: 'Offering something that others do not have, so that buyers will pay more for it.' },
  { term: 'Cost leadership', definition: 'Winning by having the lowest cost in the trade.' },
  { term: 'Yield management', definition: 'Selling places that perish to the right buyer, at the right time and price, to earn the most from fixed capacity. Also called revenue management.' },
  { term: 'Fence', definition: 'A rule that keeps buyers who would pay the full price from using the low one, such as booking three weeks ahead.' },
  { term: 'Littlewood’s rule', definition: 'Keep a place for a later buyer while the chance of the full price, multiplied by what it leaves, is above what the low price leaves.' },
  { term: 'EM algorithm', definition: 'Expectation maximisation: a method that estimates full demand even for days on which places ran out.' },
  { term: 'Overbooking', definition: 'Selling more places than there are, since some who book do not come.' },
  { term: 'RAC (reservation against cancellation)', definition: 'A planned overbooking on a train: the person may travel sitting and gets a berth if one becomes free.' },
  { term: 'Dynamic pricing', definition: 'Prices that move with demand or with the places already sold, often up to a cap.' },
  { term: 'Opportunity model', definition: 'A measure that compares what was earned with the most that was possible with the demand of that day.' },
  { term: 'Profit gap', definition: 'Profit wanted less the profit that present prices bring.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Pricing strategies',
    summary:
      'Which pricing strategy fits which firm: starting from cost, rivals or demand, a high or low first price, two prices for one product, prices through the trade chain, standing apart or being the cheapest, yield management with overbooking, and the eight steps to an effective price.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
