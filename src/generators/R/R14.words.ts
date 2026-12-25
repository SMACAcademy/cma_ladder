/** R14 word templates: multiply or divide, kinds of deals, what arbitrage does to prices, statements and slips. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R14.shared';

type Op = 'times' | 'first' | 'second' | 'no';
const OPS: Record<Op, Category> = {
  times: { label: 'Multiply the two rates', means: 'The middle currency would have to stand as base in one rate and as price in the other.', chosen: 'Chose to multiply.' },
  first: { label: 'Divide the first rate by the second', means: 'Both rates would have to be prices of the same currency, with the wanted price in the first.', chosen: 'Divided the first by the second.' },
  second: { label: 'Divide the second rate by the first', means: 'This gives the price the other way round, or leaves a currency that nobody asked for.', chosen: 'Divided the second by the first.' },
  no: { label: 'It cannot be worked out from these two rates', means: 'The two rates would have to lack a common currency, or one of the currencies that are asked for.', chosen: 'Missed the common currency.' },
};
const PAIRS: Item<Op>[] = [
  item('Given: ₹ per US $ and US $ per £. Wanted: ₹ per £.', 'times', 'first', 'The dollar is priced in the first rate and is the price in the second. It drops out when the two are multiplied.'),
  item('Given: ₹ per US $ and US $ per €. Wanted: ₹ per €.', 'times', 'first', 'Rupees for a dollar times dollars for a euro give rupees for a euro.'),
  item('Given: ¥ per US $ and US $ per A $. Wanted: ¥ per A $.', 'times', 'second', 'Yen for a dollar times dollars for an Australian dollar.'),
  item('Given: S $ per € and ₹ per S $. Wanted: ₹ per €.', 'times', 'first', 'Singapore dollars for a euro times rupees for a Singapore dollar.'),
  item('Given: ₹ per US $ and S $ per US $. Wanted: ₹ per S $.', 'first', 'times', 'Both are prices of one US dollar. The same dollar costs so many rupees or so many Singapore dollars.'),
  item('Given: ₹ per US $ and CHF per US $. Wanted: ₹ per CHF.', 'first', 'times', 'Rupees for a dollar, divided among the francs for the same dollar.'),
  item('Given: ₹ per € and US $ per €. Wanted: ₹ per US $.', 'first', 'times', 'Both rates price the euro. Rupees are wanted as the price, so they go on top.'),
  item('Given: ¥ per € and ¥ per £. Wanted: £ per €.', 'first', 'times', 'Yen for a euro, divided by yen for a pound, give the pounds that a euro buys.'),
  item('Given: S $ per US $ and ₹ per US $. Wanted: ₹ per S $.', 'second', 'first', 'Rupees are wanted as the price, so the rate with rupees goes on top. It is the second one here.'),
  item('Given: CHF per € and ₹ per €. Wanted: ₹ per CHF.', 'second', 'first', 'Rupees for a euro, divided by francs for the same euro.'),
  item('Given: US $ per £ and ₹ per £. Wanted: ₹ per US $.', 'second', 'times', 'One pound costs so many rupees or so many dollars. Rupees go on top.'),
  item('Given: ₹ per US $ and ¥ per €. Wanted: ₹ per ¥.', 'no', 'times', 'No currency stands in both rates, so there is no bridge between rupee and yen.'),
  item('Given: ₹ per US $ and US $ per £. Wanted: ₹ per €.', 'no', 'times', 'The euro stands in neither of the two rates.'),
  item('Given: S $ per US $ and CHF per £. Wanted: S $ per £.', 'no', 'first', 'A rate between US dollar and Swiss franc, or between two others of the four, is missing.'),
];

type Kind = 'two' | 'three' | 'spec' | 'cover';
const KINDS: Record<Kind, Category> = {
  two: { label: 'Two-point arbitrage', means: 'One currency would be bought and sold at once in two places.', chosen: 'Took it for a gap between two places.' },
  three: { label: 'Three-point arbitrage', means: 'Three currencies would have to be exchanged in a round, at once.', chosen: 'Took it for a round of three currencies.' },
  spec: { label: 'Speculation', means: 'The gain would depend on a rate that is not known yet.', chosen: 'Took it for speculation.' },
  cover: { label: 'Neither arbitrage nor speculation: a payment or a hedge', means: 'There would be a sum of a trade behind the deal.', chosen: 'Took it for a payment or a hedge.' },
};
const DEALS: Item<Kind>[] = [
  item('A dealer buys pounds from a bank in Mumbai and in the same minute sells them to a bank in London that pays more rupees for them.', 'two', 'three', 'One currency, two places, one moment.'),
  item('Euros cost ₹ 104.20 at one bank and are taken at ₹ 104.35 by another. A dealer deals with both at once.', 'two', 'spec', 'Both rates are known, and only euros and rupees are used.'),
  item('A bank notices that the dollar is cheaper in Singapore than in Dubai, buys in Singapore and sells in Dubai before the rates change.', 'two', 'three', 'The same currency is bought at one place and sold at another.'),
  item('A dealer changes rupees into dollars, dollars into pounds and pounds back into rupees within a minute, and has more rupees at the end.', 'three', 'two', 'Three currencies are used, and the round ends where it began.'),
  item('The direct rate of the yen in rupees does not fit its rate through the dollar. A dealer uses this with three deals at once.', 'three', 'two', 'The gap lies between a direct rate and a cross rate.'),
  item('A bank in Zurich sells francs for euros, euros for dollars and dollars for francs at three screens at once.', 'three', 'two', 'The round goes through three currencies.'),
  item('A dealer buys Swiss francs in the morning and plans to sell them after a meeting of the central bank in the afternoon.', 'spec', 'two', 'Nobody knows the afternoon rate in the morning.'),
  item('A fund changes rupees into dollars and these into pounds, and waits for the pound to rise.', 'spec', 'three', 'The third step is left open, and its rate is unknown.'),
  item('A trader buys euros in Paris and will offer them to banks in Mumbai next week.', 'spec', 'two', 'The two deals are a week apart, so the selling rate is a guess.'),
  item('An importer in Pune must pay pounds. It buys dollars and then pounds with them, as this is cheaper today than buying pounds directly.', 'cover', 'three', 'The pounds are needed for a bill. The importer only picks the cheaper of two ways.'),
  item('An exporter compares two banks and sells its euros to the one with the higher bid.', 'cover', 'two', 'The euros come from a sale. Nothing is bought at the other bank.'),
  item('A shipping company sells the dollars of next month’s freight forward.', 'cover', 'spec', 'A receipt that is known already is made safe.'),
];

type Push = 'up' | 'down' | 'stay' | 'narrow';
const PUSHES: Record<Push, Category> = {
  up: { label: 'It is pushed up', means: 'Dealers would have to buy at this rate.', chosen: 'Said that the rate rises.' },
  down: { label: 'It is pushed down', means: 'Dealers would have to sell at this rate.', chosen: 'Said that the rate falls.' },
  stay: { label: 'It does not move because of arbitrage', means: 'There would have to be no gain that a dealer could take.', chosen: 'Said that nothing happens.' },
  narrow: { label: 'It moves, but nobody can say in which direction', means: 'It follows from the side on which the dealers buy or sell.', chosen: 'Left the direction open.' },
};
const MOVES: Item<Push>[] = [
  item('The pound costs fewer rupees in Mumbai than in London, and the gap is wider than the spreads. What happens to its rate in Mumbai?', 'up', 'down', 'Everybody buys where the pound is cheap, and this makes it dearer there.'),
  item('A bank asks ₹ 104.10 for a euro, while others bid ₹ 104.30. What happens to the ask of this bank?', 'up', 'down', 'The bank is flooded with buyers and raises its rate.'),
  item('Dealers gain by going from rupees to dollars, from these to euros and from these to rupees. What happens to ₹ per US $?', 'up', 'down', 'In the first step dollars are bought with rupees.'),
  item('Dealers gain by going from rupees to dollars, from these to euros and from these to rupees. What happens to US $ per €?', 'up', 'down', 'In the second step euros are bought with dollars, so a euro costs more dollars.'),
  item('Dealers gain by going from rupees to pounds, from these to dollars and from these to rupees. What happens to the direct rate ₹ per £?', 'up', 'down', 'Pounds are bought with rupees in the first step.'),
  item('The pound costs fewer rupees in Mumbai than in London, and the gap is wider than the spreads. What happens to its rate in London?', 'down', 'up', 'The pounds bought in Mumbai are sold in London.'),
  item('Dealers gain by going from rupees to dollars, from these to euros and from these to rupees. What happens to the direct rate ₹ per €?', 'down', 'up', 'In the last step euros are sold for rupees.'),
  item('Dealers gain by going from rupees to pounds, from these to dollars and from these to rupees. What happens to ₹ per US $?', 'down', 'up', 'In the last step dollars are sold for rupees.'),
  item('A bank bids ₹ 71.60 for a Singapore dollar that others sell at ₹ 71.45. What happens to its bid?', 'down', 'up', 'Everybody sells to this bank, and it lowers its rate.'),
  item('The middle rates of the euro differ by 5 paise between two banks, and each bank has a spread of 20 paise. What happens to the rate of the higher bank?', 'stay', 'narrow', 'The higher bid still lies below the lower ask, so buying and selling back brings a loss.'),
  item('Direct quotation and cross quotation of the yen overlap. What happens to the direct rate?', 'stay', 'narrow', 'No round of deals brings a gain while the two overlap.'),
  item('A round of three deals would gain ₹ 900 before charges of ₹ 1,500 for every sum that a dealer can move. What happens to the direct rate?', 'stay', 'down', 'After charges there is a loss, so nobody deals.'),
];

const CROSS: Fact[] = [
  fact('A cross rate is the price of one currency in another, worked out through a third currency.', 'A cross rate is the average of the rates that two banks quote for one currency.', 'The third currency, mostly the US dollar, is the bridge.'),
  fact('₹ per US $ times US $ per £ gives ₹ per £.', '₹ per US $ divided by US $ per £ gives ₹ per £.', 'The dollar stands below in one rate and above in the other, so it drops out by multiplying.'),
  fact('If both currencies are quoted for one US dollar, one rate is divided by the other.', 'If both currencies are quoted for one US dollar, the two rates are multiplied.', 'The same dollar costs so much of the one or so much of the other.'),
  fact('When two quotations are multiplied, bid goes with bid and ask with ask.', 'When two quotations are multiplied, bid goes with ask and ask with bid.', 'Whoever pays through the dollar buys twice, each time at the ask.'),
  fact('When one quotation is divided by another, the new bid is the first bid divided by the second ask.', 'When one quotation is divided by another, the new bid is the first bid divided by the second bid.', 'The customer meets the worse side of both quotations. Dividing by the larger figure gives the smaller result.'),
  fact('The spread of a cross quotation, in per cent, is about the sum of the two spreads behind it.', 'The spread of a cross quotation, in per cent, is the difference of the two spreads behind it.', 'Two deals are made, and each costs its spread.'),
  fact('A direct quotation can be better for a customer than the way through the dollar.', 'The way through the dollar is always better for a customer than a direct quotation.', 'The way through the dollar costs two spreads. It pays only if the direct rate is out of line by more.'),
  fact('For rupees and yen, the quotation is often given for 100 yen, and the cross rate is multiplied by 100.', 'For rupees and yen, the quotation is often given for 100 yen, and the cross rate is divided by 100.', 'One yen costs well below a rupee, so the price of 100 is easier to read.'),
];
const ARB: Fact[] = [
  fact('Arbitrage between places pushes the price up where dealers buy and down where they sell.', 'Arbitrage between places pushes the price down where dealers buy and up where they sell.', 'More buyers make a currency dearer, more sellers make it cheaper.'),
  fact('The gain of an arbitrageur is known before the first deal, as all rates are fixed at once.', 'The gain of an arbitrageur is known only when the currency has been sold some days later.', 'A sale at an unknown later rate would be speculation.'),
  fact('Gaps between places last for seconds only, as computers watch all quotations.', 'Gaps between places last for days, as banks in other countries cannot see them.', 'Many dealers see the same screens and act at once.'),
  fact('After arbitrage, rates of two places may still differ a little, within the spreads and charges.', 'After arbitrage, rates of two places are equal to the last decimal.', 'A gap that is smaller than the cost of the deals brings nobody a gain.'),
  fact('A round of three deals can gain in one direction only.', 'A round of three deals gains in both directions if the gap is wide enough.', 'If a currency is too dear by the direct way, it is worth selling there and not buying there.'),
  fact('Three-point arbitrage brings the direct rate into line with the cross rate.', 'Three-point arbitrage brings all rates of the three currencies to the same figure.', 'The product of two rates and the third one then agree. The rates themselves stay different.'),
  fact('An arbitrageur needs a credit line or balances with banks, but bears no risk of a later rate.', 'An arbitrageur needs a view about the future rate of the currency.', 'Known rates on both sides make a view needless. A partner that does not pay is a risk that stays.'),
  fact('Arbitrage is one reason why a customer in Kochi and one in Kolkata get nearly the same rate.', 'Arbitrage is one reason why banks in the same country quote quite different rates.', 'Whoever quotes out of line is used by others until the rate is in line again.'),
  fact('Restrictions on moving money between countries can let a gap last.', 'Restrictions on moving money between countries close a gap more quickly.', 'If dealers may not buy on one side and sell on the other, nothing pushes the two prices together.'),
];
const COSTS: Fact[] = [
  fact('A gain between two places needs a bid at one place that lies above the ask at the other.', 'A gain between two places needs a bid at one place that lies above the bid at the other.', 'The currency is bought at an ask and sold at a bid.'),
  fact('If two quotations of the same currency overlap, two-point arbitrage brings nothing.', 'If two quotations of the same currency overlap, two-point arbitrage is sure to gain.', 'Overlapping means that each ask lies above the bid of the other place.'),
  fact('Fixed charges make a small gap useless for small sums and useful for large ones.', 'Fixed charges make a small gap useful for small sums and useless for large ones.', 'The gain grows with the sum. The fixed charge does not.'),
  fact('Charges in per cent of the sum swallow a gap or do not, whatever the sum is.', 'Charges in per cent of the sum stop mattering as soon as the sum is large.', 'Gain and charge both grow with the sum.'),
  fact('A round of three deals costs parts of three spreads.', 'A round of three deals costs one spread, as it ends in the currency in which it began.', 'Each of the three banks buys low and sells high.'),
  fact('Middle rates that differ do not prove that there is a gain.', 'Middle rates that differ prove that there is a gain.', 'Nobody can deal at a middle rate. The spreads may be wider than the gap.'),
  fact('If one bank moves its quotation while a dealer is still in the round, a gain can become a loss.', 'Once the first deal of a round is done, the gain is safe whatever the other banks quote.', 'The gain is known only if all three deals are fixed in the same moment.'),
  fact('A cross quotation that lies wholly below the direct quotation means: buy through the third currency, sell directly.', 'A cross quotation that lies wholly below the direct quotation means: buy directly, sell through the third currency.', 'Buy where the currency is cheap, sell where it is dear.'),
];

const SLIPS: Scene[] = [
  { stem: 'Rates: ₹ per US $: bid 92.0000, ask 92.2000; US $ per £: bid 1.3200, ask 1.3240. A clerk tells an importer: “A pound through the dollar costs you 92.00 × 1.32 = ₹ 121.44.” What is wrong?', correct: 'Both asks count for a buyer: ₹ 122.0728', wrong: [err('Nothing is wrong, as bid goes with bid', 'Took the side of a seller.', 'Bid times bid is what somebody gets who sells pounds.', true), err('One bid and one ask must be used: ₹ 121.8080', 'Mixed the sides.', 'Dollars are bought at the ask, and pounds are bought with them at the ask.'), err('The rates must be divided: ₹ 69.6970', 'Chose the wrong operation.', 'The dollar drops out only by multiplying.')], why: '92.20 × 1.324 = 122.0728. A customer who buys through a third currency pays two asks.' },
  { stem: 'Meru Bank quotes ₹ per €: bid 104.10, ask 104.50. Palar Bank quotes ₹ per €: bid 104.30, ask 104.70. A trainee says: “Buy at Meru Bank, sell at Palar Bank, and gain 20 paise a euro.” What is wrong?', correct: 'Buying costs 104.50 and selling brings 104.30, so 20 paise are lost', wrong: [err('The gain is 60 paise, from 104.10 to 104.70', 'Bought at a bid and sold at an ask.', 'A customer gets neither of these rates.', true), err('The direction is wrong: buy at Palar Bank and sell at Meru Bank', 'Turned the way round.', 'This loses 60 paise: 104.70 paid and 104.10 received.'), err('Nothing is wrong, as both rates of Palar Bank are 20 paise higher', 'Compared bid with bid.', 'One deal is made at an ask, the other at a bid.')], why: 'The two quotations overlap from 104.30 to 104.50. A gain needs a bid above the ask of the other bank.' },
  { stem: 'A round through three currencies turns ₹ 1,00,00,000 into ₹ 1,00,03,000 at the rates on the screens. Each of the three banks also charges ₹ 1,200. A dealer reports a gain of ₹ 3,000. What is wrong?', correct: 'Three charges leave a loss of ₹ 600', wrong: [err('The charge is due once, so the gain is ₹ 1,800', 'Counted one charge.', 'Three deals with three banks cost three charges.', true), err('Nothing is wrong, as the spreads pay the banks', 'Forgot the charges.', 'The spreads are in the rates. The charges come on top of them.'), err('Going the other way round would gain ₹ 6,600', 'Expected the other way to gain.', 'If one direction gains at the rates, the other one loses.')], why: '3,000 − 3 × 1,200 = −600. With ten times the sum, the same gap would leave ₹ 26,400.' },
  { stem: 'One US dollar costs ₹ 92 or ¥ 150. A student works out the price of ¥ 100 in rupees: “92 × 150 ÷ 100 = ₹ 138.” What is wrong?', correct: 'The rates must be divided: 92 ÷ 150 × 100 = ₹ 61.33', wrong: [err('The result must be divided by 100 once more: ₹ 1.38', 'Kept the wrong operation.', 'Multiplying two prices of the same dollar has no meaning.', true), err('Divide the other way round: 150 ÷ 92 × 100 = ₹ 163.04', 'Got yen for ₹ 100.', 'This says how many yen ₹ 100 brings.'), err('Nothing is wrong, as the dollar drops out', 'Did not check the units.', 'The dollar drops out if it is once the base and once the price.')], why: '₹ 92 and ¥ 150 are worth the same. So one yen costs 92 ÷ 150 = ₹ 0.6133, and 100 yen cost ₹ 61.33.' },
  { stem: 'The direct quotation of the pound is ₹ per £: bid 121.60, ask 121.80. Through the dollar it is bid 121.50, ask 121.75. A dealer starts a round to use the gap of 10 paise between the bids. What is wrong?', correct: 'The quotations overlap, so each round loses', wrong: [err('The dealer must begin with the direct purchase to gain', 'Looked for another direction.', 'Buying directly costs 121.80, and selling through the dollar brings 121.50.', true), err('The gap is 5 paise, as the asks differ by this', 'Compared ask with ask.', 'Neither gap is a gain. A purchase and a sale must be compared.'), err('Nothing is wrong, as a gap is a gap', 'Overlooked the spreads.', 'Buying through the dollar costs 121.75, and selling directly brings 121.60.')], why: 'Buying costs at least 121.75 and selling brings at most 121.60. The gap is smaller than the spreads.' },
  { stem: 'A pound costs ₹ 120 in Mumbai and ₹ 121 in London. A trader buys pounds in Mumbai today and plans to sell them in London on Monday. The report calls this “arbitrage with a sure gain of ₹ 1”. What is wrong?', correct: 'The rate of Monday is unknown, so this is a bet on the rate', wrong: [err('The pounds should be bought in London and sold in Mumbai', 'Turned the way round.', 'Buy where it is cheap, and this is Mumbai.', true), err('The gain is 1% and not ₹ 1', 'Took a matter of units for the slip.', 'Both figures say nearly the same. The gain is not sure at all.'), err('Nothing is wrong, as the gap is known today', 'Forgot the time between the deals.', 'Only two deals at the same moment use the gap of today.')], why: 'Arbitrage means that buying and selling rates are both fixed at once. Over the weekend, the gap can close or turn round.' },
  { stem: 'A dealer goes from rupees to dollars to euros and back to rupees and loses 0.3%. The dealer concludes: “Then the other way round must gain 0.3%.” What is wrong?', correct: 'The other way meets other sides and may lose too', wrong: [err('The other way gains exactly 0.6%, once for each direction', 'Doubled the figure.', 'A loss in one direction is no gain in the other.', true), err('Nothing is wrong, as each loss is somebody’s gain', 'Confused the dealer with the banks.', 'The banks gain the spreads in both directions.'), err('The other way loses exactly 0.3% as well', 'Took both ways for equal.', 'They lose alike only if the direct rate lies in the middle of the cross quotation.')], why: 'With wide spreads both rounds lose. A gain comes only if direct and cross quotation do not overlap.' },
  { stem: 'Quotations: ₹ per US $: bid 92.00, ask 92.20; S $ per US $: bid 1.2900, ask 1.2940. A clerk works out the bid for one Singapore dollar as 92.00 ÷ 1.29 = ₹ 71.3178. What is wrong?', correct: 'The bid must be divided by the ask: 92.00 ÷ 1.294 = ₹ 71.0974', wrong: [err('The ask must be divided by the bid: 92.20 ÷ 1.29 = ₹ 71.4729', 'Worked out the ask.', 'This is what a buyer of Singapore dollars pays.', true), err('The two bids must be multiplied: ₹ 118.6800', 'Chose the wrong operation.', 'Both rates are prices of one US dollar.'), err('Nothing is wrong, as like goes with like', 'Used the rule for multiplying.', 'When dividing, bid and ask are crossed.')], why: 'Whoever sells Singapore dollars must first buy US dollars, at 1.2940 each, and then sells them at 92.00.' },
];

const all: Template[] = [
  classifyTemplate({ id: 'R14.multiply-or-divide', conceptId: 'c1', difficulty: 'easy', cats: OPS, items: PAIRS, ask: 'What has to be done?', hints: ['Which currency stands in both rates?', 'Is it once the base and once the price, or the base both times?'], conventions: ['“₹ per £” means the rupees for one pound, and so on.'] }),
  classifyTemplate({ id: 'R14.which-kind-of-deal', conceptId: 'c4', difficulty: 'easy', cats: KINDS, items: DEALS, ask: 'What is this?', hints: ['Are all rates known at the start?', 'How many currencies take part?'] }),
  tfTemplate({ id: 'R14.tf-cross-rates', conceptId: 'c3', difficulty: 'easy', facts: CROSS, hints: ['Try it with simple figures: ₹ 90 for a dollar, US $ 1.30 for a pound.'] }),
  factTemplate({ id: 'R14.true-of-arbitrage', conceptId: 'c7', difficulty: 'medium', about: 'arbitrage in currencies', facts: ARB, hints: ['What do many dealers do at the same time, and what does this change?'] }),
  statementsTemplate({ id: 'R14.three-statements-on-spreads-and-charges', conceptId: 'c6', difficulty: 'medium', about: 'gains from arbitrage', facts: COSTS, hints: ['Buy at an ask, sell at a bid.'] }),
  classifyTemplate({ id: 'R14.what-arbitrage-does-to-the-rate', conceptId: 'c7', difficulty: 'medium', cats: PUSHES, items: MOVES, ask: 'Choose what follows from arbitrage.', hints: ['Is there a gain at all after spreads and charges?', 'Is the currency bought or sold at this rate?'] }),
  sceneTemplate({ id: 'R14.what-is-wrong-with-the-round', conceptId: 'c6', difficulty: 'complex', scenes: SLIPS, hints: ['Work the case out yourself before you read the options.'] }),
];
export const wordTemplates: Template[] = all.map(twoMarks);
