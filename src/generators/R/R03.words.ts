/** R03 word templates: which side to take, basis risk, the choice of a contract, a new beta, what a hedge costs in cash, and how to judge its result. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R03.shared';

// ---------------------------------------------------------------- c1: long and short hedge

type S = 'short' | 'long' | 'none' | 'close';
const SIDES: Record<S, Category> = {
  short: { label: 'Sell futures', means: 'The danger is a falling price of something that is owned or will be sold.', chosen: 'Took it for a short hedge.' },
  long: { label: 'Buy futures', means: 'The danger is a climbing price of something that has to be bought.', chosen: 'Took it for a long hedge.' },
  none: { label: 'No futures: there is no open risk', means: 'Purchase and sale are fixed already, or others bear the price.', chosen: 'Saw no open risk.' },
  close: { label: 'Close the futures held', means: 'The risk is gone, so futures kept any longer would be a bet.', chosen: 'Took the risk for gone.' },
};
const CASES: Item<S>[] = [
  item('A tea estate will pick its leaves in two months and fears lower prices then.', 'short', 'long', 'The leaves will be sold, so a fall hurts.'),
  item('A dealer has 40 tonnes of zinc in store. No buyer has been found yet.', 'short', 'none', 'The stock loses value if zinc gets cheaper.'),
  item('A fund must sell shares in six weeks to pay out its savers. The shares may not be sold earlier.', 'short', 'close', 'A fall in the next six weeks hurts. Sold index futures make up for it.'),
  item('A mill has bought a large stock of cotton. It sells its yarn at the prices of the day, which follow those of cotton.', 'short', 'long', 'If cotton falls, the yarn falls with it, and the stock was bought dear.'),
  item('A jeweller has agreed on fixed prices for bangles until March and buys silver each week.', 'long', 'short', 'Dearer silver cannot be passed on.'),
  item('A maker of wires has just signed an order at a fixed price. The copper is still to be bought.', 'long', 'none', 'The sale is fixed, and the purchase is open.'),
  item('A pension fund will get a large sum in May and wants to buy shares with it. It fears that they will be dearer by then.', 'long', 'short', 'Bought index futures make up for a rise until May.'),
  item('A trader has sold shares short and fears that the whole market will climb.', 'long', 'short', 'The shares must be bought back later, so a rise hurts.'),
  item('A dealer buys 200 quintals of cotton and sells them on the same morning at a fixed price, for delivery next week.', 'none', 'short', 'Both prices are fixed, so nothing is open.'),
  item('A power company passes every change of the coal price on to its customers by contract.', 'none', 'long', 'The customers bear the price.'),
  item('A jeweller works on gold that the customers bring and own.', 'none', 'long', 'The value of the gold is the risk of the customers.'),
  item('A smelter sold futures against its stock of copper. Today the whole stock was sold at a fixed price.', 'close', 'short', 'Without a stock, sold futures are a bet on a falling price.'),
  item('A factory bought futures for the oil it would need in June. Today it bought all that oil in the spot market.', 'close', 'long', 'The need is covered, so the futures have done their work.'),
  item('A fund bought index futures while it waited for money. The money has come and has been put into shares.', 'close', 'none', 'With shares and futures it would be in the market twice.'),
];

const FACTS: Fact[] = [
  fact('A short hedge protects someone who owns goods or will sell them.', 'A short hedge protects someone who still has to buy goods.', 'Sold futures gain if the price falls, which is what an owner fears.'),
  fact('A hedge takes away the gain of a good price as well as the loss of a bad one.', 'A hedge takes away the loss of a bad price and leaves the gain of a good one.', 'Futures work in both directions. Keeping the gain is what an option is paid for.'),
  fact('A loss on the futures is no proof of a bad hedge.', 'A loss on the futures proves that the hedge was a mistake.', 'The goods have usually gained then. Only the two together can be judged.'),
  fact('A hedge can be right although the futures have another underlying than the goods.', 'A hedge works only if futures and goods are the same thing.', 'Such a cross hedge works as well as the two prices move together.'),
  fact('A firm whose customers bear every price change needs no hedge for this price.', 'Every firm that uses copper needs a hedge against its price.', 'If the price is passed on, nothing is open. A hedge would create a risk.'),
  fact('If all rivals are unhedged and selling prices follow costs, a hedge can make profits vary more.', 'A hedge of the raw material makes the profit steadier in every firm.', 'If selling prices fall with costs, the one with the fixed cost is left with a loss.'),
  fact('Futures are bought back when hedged goods are sold.', 'Futures are kept until expiry when hedged goods are sold early.', 'Once the goods are gone, sold futures are a bet.'),
  fact('A hedge fixes a price near the futures price of the first day.', 'A hedge fixes the spot price of the first day.', 'The gap between the two, the basis, runs off until the delivery.'),
  fact('A long hedge can also protect a trader who has sold shares short.', 'A long hedge is of use only to a user of raw materials.', 'Whoever has to buy later fears a rise, and shares sold short have to be bought back.'),
  fact('A hedge of 60% of the quantity can be a sensible choice.', 'A hedge is right only if it covers the whole quantity.', 'If quantity or view is unsure, a part cover limits the harm on both sides.'),
  fact('A hedge does not raise the profit that can be expected on average.', 'A hedge raises the profit that can be expected on average.', 'In fair markets it changes the spread of the results and costs a little for dealing.'),
];

// ---------------------------------------------------------------- c3: basis risk

const RISK: Fact[] = [
  fact('Basis risk is there if the futures expire later than the day on which the goods are sold.', 'Basis risk is gone if the futures expire later than the day on which the goods are sold.', 'Before expiry, futures and spot price need not be equal.'),
  fact('An owner with sold futures gains if futures price less spot price shrinks.', 'An owner with sold futures gains if futures price less spot price grows.', 'The futures are bought back cheaply compared with what the goods bring.'),
  fact('A user with bought futures gains if futures price less spot price grows.', 'A user with bought futures gains if futures price less spot price shrinks.', 'The futures are sold dear compared with what the goods cost.'),
  fact('A hedge replaces the risk of the price by the smaller risk of the basis.', 'A hedge removes the risk of the price and the risk of the basis.', 'Spot and futures price move together, but not in step to the last rupee.'),
  fact('A contract that expires soon after the need usually fits best.', 'A contract that expires shortly before the need usually fits best.', 'One that expires too early leaves the last weeks open or has to be rolled over.'),
  fact('Among several futures for a cross hedge, the one with the highest correlation to the goods is best.', 'Among several futures for a cross hedge, the one with the lowest price is best.', 'The part of the variance that goes is the square of the correlation.'),
  fact('Goods of another quality than the futures bring a basis risk.', 'Goods of another quality than the futures bring no basis risk, if the name is the same.', 'The two qualities can become dearer or cheaper by different sums.'),
  fact('Goods in a far-off town may move differently from the futures of an exchange.', 'The place where the goods lie has no effect on the hedge.', 'Transport and local supply make a price of their own.'),
  fact('A perfect hedge needs the same goods, the same quantity and the same day.', 'A perfect hedge needs only the same quantity.', 'If any of the three differs, a gap may open between goods and futures.'),
  fact('Prices in the days just before expiry can jump, so many hedgers choose a later month.', 'Futures are steadiest in their last days, so hedgers keep them until the end.', 'Those who must close or deliver can push the price about.'),
  fact('Lots of a fixed size mean that some of the goods may stay open.', 'Futures can be bought for exactly any quantity.', 'The number of lots has to be a whole number.'),
];

// ---------------------------------------------------------------- c7: a new beta

const BETA: Fact[] = [
  fact('Selling index futures lowers the beta of a portfolio.', 'Selling index futures raises the beta of a portfolio.', 'Sold futures lose if the market climbs, and so work against the shares.'),
  fact('Buying index futures raises the beta of a portfolio.', 'Buying index futures leaves the beta of a portfolio unchanged.', 'Bought futures move with the market and add to the shares.'),
  fact('A full hedge by beta takes the risk of the market away, not that of the single companies.', 'A full hedge by beta takes all risk of a portfolio away.', 'Futures on an index know nothing of a fire in one factory.'),
  fact('If more futures are sold than a full hedge needs, the beta turns negative.', 'If more futures are sold than a full hedge needs, the beta stays at nil.', 'The portfolio then gains from a fall: this is a bet and no hedge.'),
  fact('A portfolio with a beta of 1.4 needs more lots than one of the same value with a beta of 0.8.', 'Two portfolios of the same value need the same number of lots, whatever their betas.', 'The lively portfolio loses more in a fall.'),
  fact('A fund that gets a large sum can buy index futures at once and the shares one by one.', 'A fund that gets a large sum has to stay out of the market until all shares are chosen.', 'The futures bring the market return in the meantime and are sold as the shares are bought.'),
  fact('After a sharp change of prices, the number of lots should be worked out again.', 'Once the number of lots is right, it stays right until expiry.', 'Value of the shares, futures price and beta all move.'),
  fact('A fully hedged portfolio earns about the riskless rate plus the skill of the manager.', 'A fully hedged portfolio earns nothing at all.', 'The futures were sold above the index by the cost of carry, and well-chosen shares may beat the index.'),
  fact('The beta of a portfolio is an estimate from the past.', 'The beta of a portfolio is a fixed figure that futures prices contain.', 'If it turns out higher in a fall, the hedge was too small.'),
  fact('Futures are cheaper than selling and buying back all the shares for a few weeks.', 'For a few weeks, selling and buying back all the shares is cheaper than futures.', 'Dealing in the futures costs only a small part of what two rounds of share deals cost.'),
];

// ---------------------------------------------------------------- c3: choice of a contract

const CHOICE: Scene[] = [
  { stem: 'A smelter will sell copper in mid-July. Copper futures expire at the end of each month, and those for June, July, August and December are traded well. Which contract suits a hedge best?', correct: 'July: it expires soon after the sale', wrong: [
    err('June: it is the cheapest one to trade', 'Chose an expiry before the sale.', 'The first half of July would be open.', true),
    err('December: it needs no renewal at all', 'Chose the longest contract.', 'In July it is far from its expiry, so its basis is less certain.'),
    err('June and December, half of each', 'Mixed two contracts that both miss the date.', 'July fits by itself.'),
  ], why: 'The closer the expiry to the sale, the closer futures and spot price are. But the expiry must not come first.' },
  { stem: 'A maker of brass can hedge with copper futures (correlation with brass +0.92), zinc futures (+0.71) or an index of all metals (+0.80). Which one takes away most of the risk?', correct: 'Copper futures, about 85% of the variance', wrong: [
    err('Zinc futures, as zinc is in brass as well', 'Looked at what the metal is made of only.', 'What counts is how closely the prices move together.', true),
    err('The index, as it covers several metals', 'Took spreading for a hedge.', 'Its correlation is lower than that of copper.'),
    err('All three alike, as all are above 0.70', 'Left out the square.', 'The squares are 85%, 50% and 64%.'),
  ], why: '0.92² = 0.846. The effectiveness is the square of the correlation.' },
  { stem: 'A dealer has silver of 92.5% purity. The futures are on pure silver. Three years of prices show that the gap between the two hardly moves. What follows?', correct: 'The futures are a good hedge, with a small basis risk', wrong: [
    err('The futures are of no use for another purity', 'Asked for the same goods.', 'It is enough that the prices move together.', true),
    err('The hedge is perfect, as both are silver', 'Went by the name.', 'The gap can still move a little.'),
    err('The dealer has to melt and refine the silver first', 'Thought of delivery.', 'The futures are closed before expiry, and the silver goes to its usual buyers.'),
  ], why: 'A steady gap does no harm. Only its changes are a risk.' },
  { stem: 'A firm needs oil in twelve months. Futures for twelve months exist, but only a few lots are traded a day. Those for two months are traded in great number. What speaks for the short ones, rolled over again and again?', correct: 'They can be opened and closed at small cost', wrong: [
    err('They fix the price for the whole year at once', 'Forgot the gaps at each renewal.', 'Each time the next contract may cost more or less than the old one.', true),
    err('They need no margin, as they are short', 'Made up a rule.', 'Every futures contract needs a margin.'),
    err('They always gain at each renewal', 'Took one case for a rule.', 'In contango, someone who has bought pays a little more each time.'),
  ], why: 'The price for it is the risk of each renewal. In a thin market, though, one could lose more by a single order.' },
  { stem: 'A farmer near a small town sells tomatoes. The only futures are on onions, and the two prices have a correlation of +0.15. What should the farmer do?', correct: 'Leave the futures: they would take away 2% of the variance', wrong: [
    err('Sell onion futures one to one, as both are vegetables', 'Went by the kind of goods.', 'A price that moves on its own adds risk to the risk.', true),
    err('Sell onion futures for 15% of the quantity', 'Took the correlation for the part that goes.', 'It is squared: 0.15² = 0.0225. The effort would bring almost nothing.'),
    err('Buy onion futures, as the correlation is low', 'Drew a wrong conclusion from a weak tie.', 'Buying would not protect against a fall either.'),
  ], why: 'A forward with a shop or a factory that makes sauce would be a real cover.' },
  { stem: 'A fund holds shares of small companies only. Futures on an index of large companies are traded well, those on small companies hardly at all. The manager uses the index of large companies. Which danger is left?', correct: 'Small companies may fall more than the large ones', wrong: [
    err('None, as all shares fall together in a crisis', 'Took a common direction for the same size of a move.', 'In a crisis, small companies often fall more.', true),
    err('The futures may not be settled at the index', 'Doubted the end point.', 'They are settled at their own index for sure.'),
    err('The fund may have to deliver large companies', 'Expected a delivery.', 'Index futures are settled in cash.'),
  ], why: 'This is the basis risk of a cross hedge. A beta measured against that very index makes it smaller but does not remove it.' },
  { stem: 'Two contracts fit a user of cotton. Contract A expires a week after the purchase and has a correlation of +0.95. Contract B expires on the day of the purchase, is hardly traded, and has a gap of 2% between buying and selling price. Which one is better?', correct: 'Contract A: the week costs less than the gap of B', wrong: [
    err('Contract B: only the date counts', 'Looked at the date alone.', 'Opening and closing B would cost about 2% of the value.', true),
    err('Neither: without the same day there is no hedge', 'Asked for a perfect hedge.', 'A correlation of 0.95 takes away 90% of the variance.'),
    err('Both together, each for the whole quantity', 'Doubled the cover.', 'The user would hold a bet on cotton of the same size.'),
  ], why: 'A good hedge is a balance between fit and cost.' },
  { stem: 'A hedger bought futures that expire three weeks before the goods are needed. On expiry day, the hedger closes them and does nothing more. What has gone wrong?', correct: 'The last three weeks are open to a rise of the price', wrong: [
    err('Nothing, as the price has been fixed', 'Took the hedge for finished.', 'The goods are still to be bought at the price of three weeks later.', true),
    err('The goods had to be taken from the exchange', 'Took delivery for a duty of all hedgers.', 'Futures may be closed. But the cover has to go on.'),
    err('The futures should have been sold at the start', 'Took the wrong side.', 'Someone who will buy goods buys futures.'),
  ], why: 'The hedger should have bought the next contract on the same day, or a later one from the start.' },
];

// ---------------------------------------------------------------- c8: hedges in practice

const TROUBLE: Scene[] = [
  { stem: 'A firm has promised oil to its customers at fixed prices for five years and has bought futures for two months for the whole quantity, to be rolled over. Oil then falls by a third. What is the danger?', correct: 'Margin calls fall due now, while the gain comes over five years', wrong: [
    err('None, as the promises gain what the futures lose', 'Looked at the values and not at the cash.', 'The gain on the promises comes in bit by bit. The loss is due every evening.', true),
    err('The customers will ask for the old, higher prices', 'Turned the interest of the customers round.', 'It is they who pay more than the market now and may want to get out.'),
    err('The futures cannot be rolled over after a fall', 'Made up a rule.', 'They can, but at a cost if later months are dearer.'),
  ], why: 'A hedge can be right in value and still break a firm for want of cash. The size has to fit the credit lines.' },
  { stem: 'A hedge of a stock ended with a loss of ₹ 12 lakh on the futures and a gain of ₹ 12.4 lakh on the goods. The board wants to dismiss the treasurer for the loss. What is the right view?', correct: 'The hedge worked: both together changed by only ₹ 0.4 lakh', wrong: [
    err('The treasurer should have waited for the price to climb', 'Judged by what was known later.', 'The aim was to be safe from a fall, not to guess the price.', true),
    err('The futures should have been bought and not sold', 'Took the wrong side.', 'Then a fall of the price would have hurt twice.'),
    err('The hedge failed, as it earned less than no hedge', 'Compared with a lucky case.', 'With a fall it would have been the other way round. The aim is a steady result.'),
  ], why: 'A hedge is judged by how steady the whole is. Its loss on one side is the mirror of a gain on the other.' },
  { stem: 'An exporter expects to sell 500 tonnes and sells futures for 500 tonnes. Because of a drought only 300 tonnes are harvested, and the price climbs by 40%. What happened to the hedge?', correct: 'Futures for 200 tonnes became a bet and brought a loss', wrong: [
    err('It worked, as futures were sold for the whole plan', 'Looked at the plan and not at the harvest.', 'There were no goods to gain on for the last 200 tonnes.', true),
    err('It brought a gain, as the price climbed', 'Took the wrong side.', 'Sold futures lose if the price climbs.'),
    err('The exchange cuts the futures to 300 tonnes', 'Made up a rule.', 'The contracts stand as they are.'),
  ], why: 'If the quantity is unsure, cover only what is nearly certain. A bad harvest often comes with a high price.' },
  { stem: 'A treasurer has hedged the copper needed for the year. In March the treasurer closes half of the futures “because copper looks weak” and opens them again in May. What is this?', correct: 'A bet: the cover now follows a view of the price', wrong: [
    err('Rolling over, as contracts are closed and opened', 'Mixed up two things.', 'When rolling over, the new contract is opened on the same day.', true),
    err('A tailing of the hedge for the daily settlement', 'Took a view for a fine adjustment.', 'Half of the cover is no fine adjustment.'),
    err('A cross hedge, as two months are used', 'Took the word for another month.', 'A cross hedge uses futures on other goods.'),
  ], why: 'This may be allowed, but the board has to know it, and limits are needed. Otherwise a hedger turns into a speculator step by step.' },
  { stem: 'A user of cotton rolls over bought futures every month. The next month always costs ₹ 25 more than the one that expires, and the spot price does not move. What does the hedge do?', correct: 'It costs about ₹ 25 a month, as the basis runs off', wrong: [
    err('It costs nothing, as the spot price does not move', 'Looked at the spot price only.', 'Each contract is bought above the spot price and falls to it.', true),
    err('It brings ₹ 25 a month, as the later month is dearer', 'Took the wrong side.', 'The user buys the dear contract and sells the cheap one.'),
    err('It costs ₹ 25 once, on the first day', 'Counted one renewal.', 'The gap has to be paid each month.'),
  ], why: 'In contango, holding bought futures costs about what storing the goods would. For a seller it is the other way round.' },
  { stem: 'All makers of cables let their selling prices follow copper. One of them buys copper futures for the whole year. Copper then falls by 25%. How does this maker fare?', correct: 'Worse than its rivals: selling prices fell, its cost did not', wrong: [
    err('Better than its rivals, as it was hedged', 'Took hedged for safe.', 'The fixed cost meets a falling selling price.', true),
    err('Just as its rivals, as all use copper', 'Left out the futures.', 'The rivals buy at the lower price.'),
    err('Better, as bought futures gain in a fall', 'Took the wrong side.', 'They lose.'),
  ], why: 'Before hedging, ask what a price change does to the whole profit. Here cost and selling price already moved together.' },
  { stem: 'A fund manager has hedged a portfolio in full by its beta. The index falls by 8%, and the futures gain what they should. Yet the fund loses 3%. What is the most likely reason?', correct: 'The shares fell more than their beta says', wrong: [
    err('The futures were not settled in time', 'Looked at the futures.', 'They gained what they should.', true),
    err('A full hedge always costs 3%', 'Made up a rule.', 'The costs of dealing are far smaller.'),
    err('The futures should have been bought', 'Took the wrong side.', 'Then the loss would have been far larger.'),
  ], why: 'Beta is an average of the past. News about the single companies is not covered by index futures.' },
  { stem: 'A firm sells futures on 100 tonnes against 100 tonnes of goods. Day by day, gains and losses are settled and earn or cost interest. An expert suggests 98 tonnes of futures. Why?', correct: 'Daily sums bear interest until the end, so a few less will do', wrong: [
    err('Two tonnes are lost on the way to the customer', 'Looked for a loss of goods.', 'The question is about the futures.', true),
    err('The exchange allows only even numbers below 100', 'Made up a rule.', 'There is no such rule.'),
    err('A hedge must never cover everything', 'Took a habit for a reason.', 'It may. The reason here is the daily settlement.'),
  ], why: 'This is called **tailing the hedge**: the number of futures is discounted for the time that is left.' },
  { stem: 'A firm hedges its silver with a contract that expires in eight weeks. On the last day it forgets to sell the next contract, and does so nine days later. Silver falls sharply in between. What follows?', correct: 'The fall of these nine days is not made up for', wrong: [
    err('The new contract makes up for it later', 'Let futures work backwards.', 'It was sold at the lower price already.', true),
    err('The old contract still gains in these days', 'Kept an expired contract alive.', 'It was settled on its last day.'),
    err('Nothing, as nine days are too short to matter', 'Guessed.', 'A sharp fall can come within a day.'),
  ], why: 'Rolling over means closing the old and opening the new contract at the same time, best some days before expiry.' },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'R03.which-side-to-take', conceptId: 'c1', difficulty: 'easy', cats: SIDES, items: CASES, ask: 'What fits a hedger here?', hints: ['Is anything still open? If so, does a rise or a fall of the price hurt?'] }),
  matchTemplate({
    id: 'R03.match-the-term',
    conceptId: 'c3',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Short hedge', 'Selling futures against goods that are owned'],
      ['Long hedge', 'Buying futures for goods that are needed later'],
      ['Basis risk', 'Goods and futures do not move by the same sum'],
      ['Cross hedge', 'Futures on other goods than those to be covered'],
      ['Hedge ratio', 'Futures per unit of the goods'],
      ['Effectiveness of a hedge', 'Part of the variance that is taken away'],
      ['Rolling over', 'Closing one contract and opening a later one'],
      ['Tailing the hedge', 'Fewer futures because of the daily settlement'],
      ['Hedge by beta', 'Index futures against the market risk of shares'],
      ['Part cover', 'Futures for only some of the quantity'],
      ['Perfect hedge', 'Same goods, same quantity, same day'],
    ],
    hints: ['Start with the terms that you know for sure.'],
  }),
  factTemplate({ id: 'R03.true-of-the-basis-risk', conceptId: 'c3', difficulty: 'easy', about: 'the risk that stays after a hedge', ask: 'either', facts: RISK, hints: ['Compare goods, quantity, place and day with the contract.'] }),
  tfTemplate({ id: 'R03.tf-what-a-hedge-does', conceptId: 'c1', difficulty: 'medium', facts: FACTS, hints: ['Look at goods and futures together.'] }),
  statementsTemplate({ id: 'R03.three-statements-on-beta', conceptId: 'c7', difficulty: 'medium', about: 'index futures and the beta of a portfolio', facts: BETA, hints: ['Sold futures work against the shares, bought ones with them.'] }),
  sceneTemplate({ id: 'R03.which-contract-to-choose', conceptId: 'c3', difficulty: 'medium', scenes: CHOICE, hints: ['Look at the day of expiry, at the correlation, and at how well the contract is traded.'] }),
  sceneTemplate({ id: 'R03.what-went-wrong-with-the-hedge', conceptId: 'c8', difficulty: 'complex', scenes: TROUBLE, hints: ['Put goods and futures side by side, then ask when the cash flows.'] }),
].map((t) => twoMarks(t as Template));
