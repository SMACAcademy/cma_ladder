/** R02 word templates: derivatives and their users, forward against futures, basis, margins, reasons why mispricing lasts, and what happens at expiry. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R02.shared';

// ---------------------------------------------------------------- c1: derivatives and their users

const DERIVED: Fact[] = [
  fact('The value of a derivative hangs on the price of something else, its underlying.', 'A derivative has a value of its own that hangs on no other price.', 'The underlying may be a share, an index, a currency, a rate of interest or a commodity.'),
  fact('In a futures contract, the gain of one side equals the loss of the other, before costs.', 'In a futures contract, both sides can gain at the same time from the same move of the price.', 'One side agreed to buy and the other to sell at the same price. No new money is made.'),
  fact('Derivatives pass risk on from one person to another.', 'Derivatives make the risk of the economy disappear.', 'Someone else takes the risk over, because it offsets a risk of that person or for the hope of a gain.'),
  fact('Futures prices help everybody to see what a delivery in the future costs today.', 'Futures prices tell for sure what the price will be on the day of delivery.', 'They come mostly from the price of today and the cost of holding. They are no prophecy.'),
  fact('A small margin makes both gains and losses large for the money put up.', 'A small margin makes gains large but keeps losses small.', 'The result is made on the whole contract value. The lever works in both directions.'),
  fact('Forwards, futures, options and swaps are the basic kinds of derivatives.', 'Shares, bonds and deposits are the basic kinds of derivatives.', 'Shares, bonds and deposits can be the underlying, but they are not derived from another price.'),
  fact('A hedger already has a risk from the business and wants to be rid of it.', 'A hedger has no risk at first and takes one on for a gain.', 'Taking on a risk for the hope of a gain is what a speculator does.'),
  fact('An arbitrageur lives on two prices that do not fit together.', 'An arbitrageur lives on guessing the direction of the price.', 'Buying the cheap one and selling the dear one locks a gain in, whatever happens later.'),
  fact('Speculators are useful to hedgers, as they take the other side of the trade.', 'Speculators do nothing but harm to hedgers, as they push them out of the market.', 'Without them, a hedger might find nobody to trade with.'),
  fact('With an option, only one side is bound. With a forward, both are.', 'With an option, both sides are bound. With a forward, only the buyer is.', 'The holder of an option may let it lapse. The parties to a forward must perform.'),
  fact('A derivative can be used to lower a risk or to raise it.', 'A derivative always raises the risk of the firm that uses it.', 'It depends on whether the firm has an opposite risk already.'),
];

type U = 'sellHedge' | 'buyHedge' | 'bet' | 'arb';
const USERS: Record<U, Category> = {
  sellHedge: { label: 'A hedger who sells futures', means: 'This person owns or will have the goods and fears a falling price.', chosen: 'Took the person for a selling hedger.' },
  buyHedge: { label: 'A hedger who buys futures', means: 'This person will need the goods and fears a climbing price.', chosen: 'Took the person for a buying hedger.' },
  bet: { label: 'A speculator', means: 'This person has no risk from a business and bets on the direction of a price.', chosen: 'Took the person for a speculator.' },
  arb: { label: 'An arbitrageur', means: 'This person buys and sells at the same moment to use a gap between two prices.', chosen: 'Took the person for an arbitrageur.' },
};
const AT_WORK: Item<U>[] = [
  item('A farmer will harvest cotton in three months and fixes the selling price today on the exchange.', 'sellHedge', 'buyHedge', 'The harvest will be sold, so a fall of the price is the danger.'),
  item('A refinery holds a large stock of oil and is afraid that its price will drop before it is sold.', 'sellHedge', 'bet', 'What is owned is protected by selling futures.'),
  item('A fund holds many shares, expects a rough month, and wants to keep the shares all the same.', 'sellHedge', 'buyHedge', 'Futures on an index are sold, and a fall of the shares is made up for.'),
  item('A maker of jewellery has gold in the safe for the next season and fears cheaper gold.', 'sellHedge', 'arb', 'Selling futures makes up for a fall in the value of the stock.'),
  item('A maker of cables will need copper in two months and has fixed its selling prices already.', 'buyHedge', 'sellHedge', 'Dearer copper is the danger, so copper is bought by futures.'),
  item('An airline has sold tickets for the winter and fears dearer fuel.', 'buyHedge', 'bet', 'The fuel is still to be bought, so futures are bought.'),
  item('A fund will receive money in six weeks, wants to buy shares then, and fears that they will climb before.', 'buyHedge', 'bet', 'Futures bought now make up for dearer shares later.'),
  item('A maker of cables has agreed to deliver at a fixed price all year and must still buy the copper.', 'buyHedge', 'sellHedge', 'The copper is needed later, so its price is fixed by bought futures now.'),
  item('A dentist has never touched a bale of cotton but thinks that cotton will get dearer, and buys futures.', 'bet', 'buyHedge', 'There is no need for cotton, so no risk is taken away. A new one is taken on.'),
  item('A trader without any shares sells futures on an index, as bad news is expected.', 'bet', 'sellHedge', 'No shares are there to protect. The gain comes only if the guess is right.'),
  item('A student puts savings into futures on silver after reading that silver is about to climb.', 'bet', 'arb', 'This is a bet on the direction of one price.'),
  item('A dealer sees futures far above the fair price, sells them and buys the shares at the same moment.', 'arb', 'bet', 'The gain is locked in, whichever way the share goes.'),
  item('A share is dearer on one exchange than on another. A bank buys on the one and sells on the other within a second.', 'arb', 'bet', 'Two prices for one thing are used, without a bet on its direction.'),
  item('Futures on an index are too cheap. A dealer buys them and sells all shares of the index short.', 'arb', 'sellHedge', 'Both trades are made together, and the gap between them is the gain.'),
];

// ---------------------------------------------------------------- c2: kinds of contracts

type K = 'forward' | 'futures' | 'option' | 'swap';
const CONTRACTS: Record<K, Category> = {
  forward: { label: 'Forward', means: 'Two parties agree in private on one purchase later, in any size and on any day.', chosen: 'Took it for a forward.' },
  futures: { label: 'Futures', means: 'A standard contract on an exchange, with margins and a daily settlement.', chosen: 'Took it for futures.' },
  option: { label: 'Option', means: 'One side pays a premium and may then choose whether to buy or sell.', chosen: 'Took it for an option.' },
  swap: { label: 'Swap', means: 'Two parties exchange a series of payments over some years.', chosen: 'Took it for a swap.' },
};
const DEALS: Item<K>[] = [
  item('An importer agrees with its bank today to buy 3,17,500 dollars on 14 May at a fixed rate.', 'forward', 'futures', 'Odd sum, odd date, agreed directly with a bank.'),
  item('A mill and a farmer sign a paper: 830 quintals of wheat of this farm in April, at a price fixed now.', 'forward', 'futures', 'The contract fits just these two parties, and no exchange takes part.'),
  item('Two firms agree in private that one will sell a plot of land to the other in a year at a price set today.', 'forward', 'option', 'Both are bound, and there is one single exchange later.'),
  item('A trader buys two standard lots on an exchange, puts up a margin, and is paid or charged every evening.', 'futures', 'forward', 'Lots, margin and daily settlement are the marks of futures.'),
  item('A dealer sells contracts on an index through a clearing corporation and gets out of them a week later by buying the same contracts.', 'futures', 'forward', 'A standard contract can be closed at any time by the opposite trade.'),
  item('Every contract is for one tonne of zinc of a set purity, with delivery at the end of the month. The clearing corporation answers for it.', 'futures', 'forward', 'Size, quality and date are standard, and a clearing corporation stands in between.'),
  item('A fund pays ₹ 12 per share today. In return it may sell the shares at ₹ 500 within two months, if it wishes.', 'option', 'forward', 'The fund has a right and no duty, and pays a premium for it.'),
  item('A firm pays a fee and may then buy euros at a set rate in June. If the market is cheaper, it lets the contract lapse.', 'option', 'forward', 'The choice is what the fee buys.'),
  item('A trader takes ₹ 8 per share and must sell at ₹ 300 if the other side asks for it.', 'option', 'futures', 'The other side has the right to buy. The trader has sold that right.'),
  item('For five years, a firm pays a fixed rate to a bank every half year and gets a floating rate on the same sum.', 'swap', 'forward', 'A whole series of payments is exchanged.'),
  item('Two companies agree to pay the interest on each other’s loans in two currencies until the loans end.', 'swap', 'option', 'Payments are exchanged again and again until an end date.'),
  item('Each quarter, a fund pays the return of an index and receives a fixed rate, for three years.', 'swap', 'futures', 'Series of payments against series of payments.'),
];

const AGAINST: Fact[] = [
  fact('A forward can be made for any sum and any day.', 'Futures can be made for any sum and any day.', 'Futures come in standard lots and with set dates, so that many people trade the same contract.'),
  fact('With futures, the clearing corporation stands between buyer and seller.', 'With a forward, the clearing corporation stands between buyer and seller.', 'In a forward, each side has to trust the other. This is a credit risk.'),
  fact('Futures are settled every day.', 'Forwards are settled every day.', 'With a forward, nothing is usually paid until the end. The whole gain or loss falls due on one day.'),
  fact('Futures can be left early by an opposite trade on the exchange.', 'A forward can be left early by an opposite trade on the exchange.', 'A forward is a private contract. To get out of it, the other side has to agree, or a second forward is needed.'),
  fact('A margin is put up by both the buyer and the seller of futures.', 'A margin is put up by the seller of futures only.', 'Either side can lose, so either side has to give security.'),
  fact('If interest rates do not change, forward and futures prices of the same thing are about equal.', 'Futures prices are always lower than forward prices, because of the margin.', 'Daily settlement changes the dates of the payments. With steady rates, this makes no difference to the price.'),
  fact('A forward leaves no basis risk if its size, goods and date fit exactly.', 'Futures leave no basis risk, as they are standardised.', 'Just because futures are standard, size, date or goods may not fit the need.'),
  fact('The holder of a forward has to perform even if the price has moved the wrong way.', 'The holder of a forward may walk away if the price has moved the wrong way.', 'Walking away is the right of the holder of an option, who has paid for it.'),
  fact('Making a forward at the fair price costs neither side anything on that day.', 'The buyer of a forward pays a premium on the day it is made.', 'Its worth is nil at the start. A premium is paid for an option.'),
  fact('A forward carries more risk that the other side fails than futures do.', 'Futures carry more risk that the other side fails than a forward does.', 'Margins, daily settlement and the clearing corporation keep this risk small for futures.'),
  fact('Most futures are closed before expiry by an opposite trade.', 'Most forwards are closed before expiry by an opposite trade on an exchange.', 'Futures are traded on an exchange, and their users often want the result only. A forward is private and mostly runs to its end.'),
];

// ---------------------------------------------------------------- c3: basis

const BASIS: Fact[] = [
  fact('On the day of delivery, futures price and spot price of the same thing are about equal.', 'On the day of delivery, the futures price is at its farthest from the spot price.', 'On that day, both mean “now”. A gap could be used at once by buying the one and selling the other.'),
  fact('In contango, futures stand above the spot price.', 'In contango, futures stand below the spot price.', 'Interest and storage make a later delivery dearer.'),
  fact('In backwardation, futures stand below the spot price.', 'In backwardation, futures stand above the spot price.', 'It arises if goods are scarce now, or if the income on the underlying is larger than the interest.'),
  fact('Contango does not mean that the price is expected to climb.', 'Contango shows that most traders expect the price to climb.', 'It mostly shows the cost of holding, which is there whatever people expect.'),
  fact('A high dividend yield can push index futures below the index.', 'A high dividend yield pushes index futures above the index.', 'If the yield is larger than the interest, holding the shares brings more than it costs.'),
  fact('The basis changes with interest rates and with the time left.', 'The basis stays the same from the first day to the last.', 'It holds the cost of carry for the time that is left, and this time runs out.'),
  fact('Goods that spoil quickly have no fixed tie between spot and futures price.', 'For goods that spoil quickly, the cost of carry fixes the futures price exactly.', 'The tie comes from buying, storing and delivering. This does not work with goods that cannot be stored.'),
  fact('The use of having goods at hand can hold futures below spot price plus cost of carry.', 'The use of having goods at hand lifts futures above spot price plus cost of carry.', 'This convenience yield works like an income for those who hold the goods.'),
  fact('For a share without a dividend, the cost of carry is the interest.', 'For a share without a dividend, the cost of carry is the expected gain of the price.', 'Holding a share ties up money. The expected gain is no cost.'),
  fact('Futures for a later month are usually dearer if interest is the only cost of carry.', 'Futures for all months cost the same if interest is the only cost of carry.', 'The longer the time, the more interest is saved by paying later.'),
  fact('Futures prices and spot prices mostly move in the same direction.', 'Futures prices mostly move against spot prices.', 'They are tied together by the cost of carry. This is what makes hedging work.'),
];

// ---------------------------------------------------------------- c7: margins

const MARGINS: Fact[] = [
  fact('A margin is a security and no part payment of the price.', 'A margin is a first part of the purchase price.', 'Buyer and seller both put it up, and it is given back when the position is closed, plus gains and less losses.'),
  fact('After a margin call, the account is filled up to the initial margin.', 'After a margin call, the account is filled up to the maintenance margin.', 'The maintenance margin is only the line that sets off the call.'),
  fact('Marking to market means that gains and losses are booked every day.', 'Marking to market means that contracts are valued only at expiry.', 'Thus nobody can pile up a large loss without paying for it.'),
  fact('If a margin call is not met, the broker may close the position.', 'If a margin call is not met, the position runs on until expiry without payment.', 'The rest of the margin covers the loss of closing.'),
  fact('Margins are set higher for underlyings whose prices move more.', 'Margins are the same percentage for all underlyings.', 'The margin has to cover a very bad day. This day is worse for a lively share.'),
  fact('A hedge can be right in the end and still need cash on the way.', 'A hedge never needs any cash before its end.', 'Losses on futures fall due daily, while the gain on the goods comes when they are sold.'),
  fact('With daily settlement, the loss that may stay unpaid is about that of one day.', 'With daily settlement, the loss that may stay unpaid grows until expiry.', 'Each evening the slate is wiped clean.'),
  fact('What the buyers of futures gain in a day, the sellers lose on that day.', 'Buyers and sellers of futures can both be credited on the same day for the same contracts.', 'The clearing corporation takes from the one side what it gives to the other.'),
  fact('The sum of all daily results equals the move from the first price to the last, times the units.', 'The sum of all daily results is always more than the move from the first price to the last, times the units.', 'The days in between cancel out. Only the interest on the daily sums makes a small difference.'),
  fact('A price that is steady for a day brings neither a gain nor a loss to the account.', 'A price that is steady for a day costs the buyer one day of the initial margin.', 'Only changes of the futures price are booked.'),
  fact('The clearing corporation has contracts with both sides and stays without a position of its own.', 'The clearing corporation bets against the traders.', 'It is the buyer to each seller and the seller to each buyer, so its own result is nil.'),
];

// ---------------------------------------------------------------- c6: why a gap may last

const GAPS: Scene[] = [
  { stem: 'Futures on a share stand below its price of today, although no dividend is due. Interest is 8% a year. Hardly any holder of the share is willing to lend it. Why may the gap last?', correct: 'The trade needs a short sale of the share, and nobody lends it', wrong: [
    err('The futures are fairly priced, as no dividend is due', 'Left out the interest.', 'Without a dividend, the fair price lies above the price of today.', true),
    err('Arbitrageurs would have to buy the share with a loan', 'Turned the trade round.', 'Cheap futures are bought, and the share is sold short.'),
    err('The futures will climb above the share only after expiry', 'Mixed up the days.', 'After expiry there are no futures any more.'),
  ], why: 'Whoever owns the share can still act: sell it, lend the money and buy the futures. If few holders do so, the gap may stay for a while.' },
  { stem: 'Futures stand ₹ 3 above the fair price. Buying the share and selling the futures would cost ₹ 5 in all per share. What will happen?', correct: 'Nothing: the gap lies within the costs of the trade', wrong: [
    err('Arbitrageurs will close the gap at once', 'Left out the costs.', 'They would earn ₹ 3 and pay ₹ 5.', true),
    err('Arbitrageurs will buy futures and sell the share short', 'Turned the trade round.', 'The futures are too dear and not too cheap.'),
    err('The exchange will correct the futures price', 'Looked for an authority.', 'Prices come from orders, and no one sets them.'),
  ], why: 'Around the fair price there is a band as wide as the costs. Inside it, a gap is no gift.' },
  { stem: 'A trader finds futures ₹ 20 above the fair price and sells them, without buying the share. “This is a riskless arbitrage”, says the trader. What is wrong?', correct: 'Without the share, it is a bet on a falling price', wrong: [
    err('Nothing, as futures that are too dear have to fall', 'Took one half for the whole trade.', 'Futures may stay above the fair price while both climb.', true),
    err('The futures should have been bought', 'Turned the trade round.', 'What is too dear is sold. The second half of the trade is missing.'),
    err('Futures cannot be sold by someone who has no shares', 'Made up a rule.', 'They can. It is just no arbitrage then.'),
  ], why: 'An arbitrage has two sides made at the same moment. Only then does the direction of the share not matter.' },
  { stem: 'Two dealers see the same gap: futures are ₹ 6 above the price of the share plus interest at 8%. One can borrow at 8%, the other only at 12%. The contract runs for six months, and the share costs ₹ 500. For whom does the trade pay?', correct: 'Only for the one who borrows at 8%', wrong: [
    err('For both, as the gap is the same for all', 'Left out what each one pays for money.', 'At 12%, holding the share costs ₹ 10 more for half a year.', true),
    err('Only for the one who borrows at 12%', 'Took a high rate for an advantage.', 'Dear money makes holding the share dearer.'),
    err('For neither, as futures may never stand above the share', 'Took contango for a fault.', 'The interest alone puts them above.'),
  ], why: 'The extra interest is 4% × ₹ 500 × 6 ÷ 12 = ₹ 10. This is more than the gap of ₹ 6.' },
  { stem: 'A share costs ₹ 800, and its futures for one month ₹ 792. Interest is 6% a year. The company will pay a dividend of ₹ 12 before the futures expire. What does the lower price of the futures show?', correct: 'It is fair: the dividend is larger than the interest', wrong: [
    err('The futures are too cheap and should be bought at once', 'Left out the dividend.', 'The buyer of the futures will not get the ₹ 12.', true),
    err('Traders expect bad news about the company', 'Read an opinion into the price.', 'Interest and dividend explain it: 800 + 4 − 12 = 792.'),
    err('The seller of the futures loses ₹ 8 for sure', 'Took the gap for a loss.', 'If the seller holds the share, the dividend makes up for it.'),
  ], why: 'Fair price: ₹ 800 + ₹ 4 interest − ₹ 12 dividend = ₹ 792.' },
  { stem: 'An arbitrageur has bought shares and sold futures against them. The share then climbs by 30%. A colleague is worried about the loss on the futures. What is right?', correct: 'The shares gain as much, but margin calls need cash until expiry', wrong: [
    err('The trade is lost, as the futures lose 30%', 'Looked at one side only.', 'The shares have gained about the same sum.', true),
    err('The gain is now 30% larger', 'Counted the gain of the shares only.', 'The futures have lost about the same sum.'),
    err('There is nothing to do, as futures are settled at expiry only', 'Left out the daily settlement.', 'Losses on futures are paid every evening.'),
  ], why: 'The locked-in gain is untouched. Yet cash is needed on the way, and this is a real limit to such trades.' },
  { stem: 'The spot price of onions is ₹ 3,000 a quintal, and a contract for delivery in eight months costs ₹ 2,100. Onions cannot be kept that long. Is there an arbitrage?', correct: 'No, as onions of today cannot be delivered in eight months', wrong: [
    err('Yes: buy the contract and sell onions of today', 'Took both for the same goods.', 'Someone who sells onions today cannot give them back from next season without a risk in between.', true),
    err('Yes: buy onions, store them and sell the contract', 'Took onions for goods that can be stored.', 'They would be spoilt, and the contract price is lower anyway.'),
    err('No, as contract prices are always lower', 'Took one case for a rule.', 'For goods that can be stored, they are mostly higher.'),
  ], why: 'The cost of carry ties the two prices only if the goods can be held. Here the low price speaks of the next harvest.' },
  { stem: 'Futures on an index are too dear. A dealer buys only the five largest of its fifty shares and sells the futures. What risk is left?', correct: 'The five shares may move differently from the index', wrong: [
    err('None, as the five are part of the index', 'Took a part for the whole.', 'The other 45 shares move the index too.', true),
    err('The index futures may not meet the index at expiry', 'Doubted the end point.', 'They are settled at the index, so they meet for sure.'),
    err('The dealer may have to deliver all fifty shares', 'Expected a delivery.', 'Index futures are settled in cash.'),
  ], why: 'Dealers often take a part of the shares to save costs. The price for it is a tracking error, so the trade is no longer riskless.' },
];

// ---------------------------------------------------------------- c8: expiry and settlement

const EXPIRY: Scene[] = [
  { stem: 'A saver bought futures on an index at 20,000. At expiry the index stands at 20,600. One lot stands for ₹ 50 for each point. The saver asks where the shares will be delivered. What is the right answer?', correct: 'There is no delivery: in all, ₹ 30,000 is paid in cash', wrong: [
    err('All shares of the index are delivered for ₹ 10,00,000', 'Expected a delivery of shares.', 'A basket of all shares would be clumsy, so index futures are settled in cash.', true),
    err('₹ 10,30,000 is paid in cash', 'Took the contract value for the result.', 'Only the difference of 600 points is settled.'),
    err('Nothing happens, as the saver never closed the position before the end', 'Let the contract lapse.', 'At expiry, it is settled at the final price without any order.'),
  ], why: '600 points × ₹ 50 = ₹ 30,000. Most of it has been paid day by day already.' },
  { stem: 'A trader holds bought futures on a single share until expiry. The contract is settled by delivery. The trader has put up a margin of ₹ 90,000, and the shares cost ₹ 6,00,000. What did the trader forget?', correct: 'The whole price of the shares has to be paid now', wrong: [
    err('Nothing, as the margin covers the whole purchase', 'Took the margin for the price.', 'It is a security of a part of the value only.', true),
    err('The trader has to deliver shares', 'Took the other side.', 'The buyer of the futures receives the shares and pays for them.'),
    err('The exchange lends the rest of the money', 'Hoped for a loan.', 'Without the money, the trader is in default.'),
  ], why: 'Whoever wants only the difference has to close the position before expiry by selling the futures.' },
  { stem: 'A speculator sold futures on a share that is settled by delivery, owns no shares and sleeps through the last trading day. What follows?', correct: 'The shares must be delivered, so they have to be bought', wrong: [
    err('Nothing, as futures are only a bet on the price', 'Took delivery for a mere form.', 'At expiry, the seller has a duty to deliver.', true),
    err('The contract moves on to the next month by its own rules', 'Expected a rollover.', 'A new contract has to be made by the trader.'),
    err('The speculator receives the shares', 'Took the other side.', 'It is the buyer who receives them.'),
  ], why: 'If the shares cannot be found, they are bought at the seller’s cost, often with a penalty.' },
  { stem: 'On the last day, futures on a share stand at ₹ 412, while the share costs ₹ 405. Both can be traded for another hour, and delivery follows. What will happen?', correct: 'Dealers buy the share and sell the futures until the gap is gone', wrong: [
    err('Nothing, as the cost of carry explains the gap', 'Left out that no time remains.', 'With no time left, there is no interest to pay.', true),
    err('Dealers buy the futures and sell the share, as futures are stronger', 'Followed the higher price.', 'What is too dear is sold.'),
    err('The share is taken off the exchange', 'Expected a step by the authority.', 'Trading closes such gaps by itself.'),
  ], why: 'This is why the two prices meet at the end. The meeting is called convergence.' },
  { stem: 'A company sold futures to protect its stock of silver, but it wants to sell the silver to its usual customer and not to deliver it to the exchange. How does it end the hedge?', correct: 'It buys the futures back on the day on which it sells the silver', wrong: [
    err('It must deliver its silver to the exchange, as it has sold futures', 'Took delivery for the only way out.', 'An opposite trade closes the position.', true),
    err('It lets the futures expire and does nothing about them', 'Took futures for an option.', 'A seller who holds on till expiry has to deliver or settle.'),
    err('It sells more futures on that day', 'Doubled the position.', 'A sold position is closed by buying.'),
  ], why: 'The result of the futures makes up for the change in the price of the silver. The goods themselves go their usual way.' },
  { stem: 'A forward to buy dollars at ₹ 86 was made at the fair price. A month later, forwards for the same day cost ₹ 88. What is the old contract worth to the buyer?', correct: '₹ 2 per dollar, discounted from the day of delivery', wrong: [
    err('Nothing, as a forward is worth nil when it is made', 'Kept the value of the first day.', 'Since then, the market has moved in favour of the buyer.', true),
    err('₹ 88 per dollar, as this is the new price', 'Took the price for the value.', 'The buyer still has to pay ₹ 86.'),
    err('Minus ₹ 2 per dollar, as the dollar has got dearer', 'Took the other side.', 'The buyer pays less than others do now.'),
  ], why: 'The buyer could sell dollars forward at ₹ 88 now and lock ₹ 2 in. The gain comes on the day of delivery, so it is discounted.' },
  { stem: 'A buyer of futures on a share has met every daily settlement. On delivery at ₹ 520 the buyer says: “I agreed on ₹ 480, so I pay ₹ 480.” What is right?', correct: 'The buyer pays ₹ 520 and has had ₹ 40 from the daily gains', wrong: [
    err('The buyer pays ₹ 480, as this price was agreed at the start', 'Left out the daily settlement.', 'The ₹ 40 has been paid out already. Nobody pays it twice.', true),
    err('The buyer pays ₹ 520, so the futures were of no use at all', 'Forgot the daily gains.', 'They came to ₹ 40 a share, so the cost is ₹ 480 in all.'),
    err('The buyer pays ₹ 560, as the gain is added to the price', 'Booked the gain the wrong way.', 'The daily gains belong to the buyer.'),
  ], why: 'Pay ₹ 520, less the gain of ₹ 40: the shares cost ₹ 480 in all, as agreed.' },
  { stem: 'A firm has to choose: a forward with its bank for exactly 48 tonnes on 9 March, or futures in lots of 5 tonnes for the end of March. It has little spare cash. Which point speaks for the forward?', correct: 'No daily payments, and size and date fit exactly', wrong: [
    err('It can be sold on the exchange at any time before March ends', 'Gave a merit of futures.', 'A forward is a private contract.', true),
    err('The clearing corporation answers for it', 'Gave a merit of futures.', 'With a forward, the firm relies on the bank.'),
    err('It gives the right to step back if prices fall', 'Gave a merit of an option.', 'Both sides of a forward are bound.'),
  ], why: 'Against it speak the risk that the bank fails, a price that is harder to compare, and the difficulty of getting out early.' },
];

export const wordTemplates: Template[] = [
  factTemplate({ id: 'R02.true-of-derivatives', conceptId: 'c1', difficulty: 'easy', about: 'derivatives and those who use them', ask: 'either', facts: DERIVED, hints: ['Ask who bears the risk before and after the trade.'] }),
  classifyTemplate({ id: 'R02.who-is-at-work', conceptId: 'c1', difficulty: 'easy', cats: USERS, items: AT_WORK, ask: 'Who is this, in the futures market?', hints: ['Is there a risk from a business? If so, does this person fear a rise or a fall?'] }),
  classifyTemplate({ id: 'R02.which-contract-is-this', conceptId: 'c2', difficulty: 'easy', cats: CONTRACTS, items: DEALS, ask: 'Which kind of derivative is this?', hints: ['One purchase or many payments? A duty or a right? Private or on an exchange?'] }),
  matchTemplate({
    id: 'R02.match-the-term',
    conceptId: 'c3',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Basis', 'Gap between futures price and spot price'],
      ['Contango', 'Futures stand above the spot price'],
      ['Backwardation', 'Futures stand below the spot price'],
      ['Convergence', 'Futures and spot price meet at expiry'],
      ['Cost of carry', 'Interest and storage, less income, until delivery'],
      ['Initial margin', 'Security put up when the contract is made'],
      ['Maintenance margin', 'Balance below which a call for money follows'],
      ['Marking to market', 'Booking gains and losses every evening'],
      ['Long position', 'Has agreed to buy, gains if the price climbs'],
      ['Short position', 'Has agreed to sell, gains if the price falls'],
      ['Convenience yield', 'Use of having the goods at hand'],
      ['Implied repo rate', 'Return fixed by buying now and selling futures'],
    ],
    hints: ['Start with the two names for the state of the market.'],
  }),
  tfTemplate({ id: 'R02.tf-forward-against-futures', conceptId: 'c2', difficulty: 'medium', facts: AGAINST, hints: ['Private and made to measure, or standard and on an exchange?'] }),
  factTemplate({ id: 'R02.true-of-the-basis', conceptId: 'c3', difficulty: 'medium', about: 'spot and futures prices', ask: 'either', facts: BASIS, hints: ['What does it cost to hold the thing until delivery, and what does it bring?'] }),
  statementsTemplate({ id: 'R02.three-statements-on-margins', conceptId: 'c7', difficulty: 'medium', about: 'margins and daily settlement', facts: MARGINS, hints: ['Both sides give security, and every evening is settled.'] }),
  sceneTemplate({ id: 'R02.why-the-gap-is-there', conceptId: 'c6', difficulty: 'complex', scenes: GAPS, hints: ['Write down both halves of the trade, and what each one costs.'] }),
  sceneTemplate({ id: 'R02.what-happens-at-the-end', conceptId: 'c8', difficulty: 'complex', scenes: EXPIRY, hints: ['Who has to pay or deliver, and can the position be closed before?'] }),
].map((t) => twoMarks(t as Template));
