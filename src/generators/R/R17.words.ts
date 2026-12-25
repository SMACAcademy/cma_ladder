/** R17 word templates: which contract fits, features of forwards, futures, options and swaps, statements, uses of the two kinds of swaps, slips. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R17.shared';

type Cover = 'buyF' | 'sellF' | 'call' | 'put';
const COVERS: Record<Cover, Category> = {
  buyF: { label: 'Buy dollar futures', means: 'Dollars would have to be paid for certain, and the rate is to be fixed.', chosen: 'Chose to buy futures.' },
  sellF: { label: 'Sell dollar futures', means: 'Dollars would have to come in for certain, and the rate is to be fixed.', chosen: 'Chose to sell futures.' },
  call: { label: 'Buy a call on dollars', means: 'Dollars would have to be paid, and the firm wants a highest rate without giving up a lower one.', chosen: 'Chose a call.' },
  put: { label: 'Buy a put on dollars', means: 'Dollars would have to come in, and the firm wants a lowest rate without giving up a higher one.', chosen: 'Chose a put.' },
};
const NEEDS: Item<Cover>[] = [
  item('An importer owes US $ 80,000 in three months and wants a fixed cost at the exchange, whatever the rate does.', 'buyF', 'sellF', 'The importer fears a dearer dollar. Futures that rise with it make up for this.'),
  item('An airline must pay a lease in dollars in June. The board wants no surprise in either direction.', 'buyF', 'call', 'A fixed rate is wanted, and dollars are to be paid.'),
  item('A printer has ordered a machine for US $ 1,20,000. It wants to fix the rate on the exchange without paying a premium.', 'buyF', 'call', 'Without a premium, only a contract that binds both ways is possible.'),
  item('An exporter of tea gets US $ 90,000 in May and wants a fixed sum in rupees through the exchange.', 'sellF', 'buyF', 'The exporter fears a cheaper dollar. Sold futures gain when it falls.'),
  item('A software firm has a signed order over US $ 2,00,000. It gives up any gain from a dearer dollar in order to be safe at no premium.', 'sellF', 'put', 'Dollars come in, and the firm accepts to be bound.'),
  item('A fund will sell American bonds in two months. It wants to lock in the rate of today’s futures.', 'sellF', 'buyF', 'The dollars from the sale are to be turned into rupees.'),
  item('An importer owes dollars in three months. It wants a ceiling for the cost, but would like to gain if the dollar falls.', 'call', 'buyF', 'The right to buy at a fixed price is the ceiling. If the dollar falls, it lapses.'),
  item('A school has been accepted for a tour abroad and will owe dollars if enough pupils sign up. It wants to know the highest cost.', 'call', 'put', 'Dollars may have to be bought. If the tour is dropped, the right simply lapses.'),
  item('A hospital has to pay for a scanner in dollars. It is ready to pay a premium today, so that no dollar costs more than ₹ 93.', 'call', 'put', 'A right to buy dollars at ₹ 93 does this.'),
  item('An exporter gets dollars in two months. It wants a floor for its rupees, but would like to gain if the dollar rises.', 'put', 'sellF', 'The right to sell at a fixed price is the floor. If the dollar rises, it lapses.'),
  item('A builder has made an offer in dollars for a bridge abroad. If it wins, it will get dollars. It wants protection against a falling dollar, and no duty to deliver.', 'put', 'sellF', 'If the offer fails, the right can be left unused. Sold futures would be an open bet.'),
  item('A singer will get a fee in dollars. The agent is ready to pay a premium today, so that no dollar brings less than ₹ 90.', 'put', 'call', 'A right to sell dollars at ₹ 90 does this.'),
];

type Kind = 'fwd' | 'fut' | 'opt' | 'swp';
const KINDS: Record<Kind, Category> = {
  fwd: { label: 'A currency forward contract', means: 'It is made with a bank for any sum and any day, and nothing is paid until then.', chosen: 'Chose the forward contract.' },
  fut: { label: 'A currency future', means: 'It is dealt on an exchange in fixed lots, with a margin and daily settlement.', chosen: 'Chose the future.' },
  opt: { label: 'A currency option', means: 'One side has a right, and pays a premium for it.', chosen: 'Chose the option.' },
  swp: { label: 'A currency swap', means: 'Interest and capital in two currencies are exchanged over years.', chosen: 'Chose the swap.' },
};
const FEATURES: Item<Kind>[] = [
  item('A bank and a customer agree on a rate for US $ 73,450 on 17 August. No money moves before this day.', 'fwd', 'fut', 'An odd sum and an odd day: this is made to measure.'),
  item('If the customer fails, only the bank with which the deal was made has a loss. No exchange stands between them.', 'fwd', 'fut', 'Each side bears the risk of the other.'),
  item('The rate is agreed between two parties over the telephone, binds both, and is settled in one payment.', 'fwd', 'opt', 'Both are bound, and there is no exchange.'),
  item('Gains and losses are paid in or out each evening.', 'fut', 'fwd', 'Daily settlement keeps losses from piling up.'),
  item('Contracts exist only for whole lots and for a few dates of the year.', 'fut', 'fwd', 'What is dealt on an exchange has to be alike for all.'),
  item('The clearing house stands between buyer and seller, and both have to leave a margin.', 'fut', 'opt', 'So neither side has to look at the credit of the other.'),
  item('The position can be closed on any trading day by an opposite deal with somebody else.', 'fut', 'swp', 'Buyers and sellers are found on the exchange at any time.'),
  item('The buyer pays a price at the start that is lost if the market offers a better rate on the last day.', 'opt', 'fut', 'This price is the premium. The right is then left unused.'),
  item('One side may choose whether the currency changes hands, the other side has to wait and see.', 'opt', 'fwd', 'The buyer has a right, the seller a duty.'),
  item('The largest loss of the buyer is known on the first day.', 'opt', 'fut', 'It is the premium.'),
  item('Two firms hand each other the sums that they have borrowed, and pay each other’s interest for five years.', 'swp', 'fwd', 'Capital and interest in two currencies are exchanged.'),
  item('Capital is handed over at the start and handed back at the end at the same rate of exchange.', 'swp', 'fut', 'So the capital bears no risk of the rate.'),
  item('A firm turns a loan in yen into a debt in rupees for its whole life with one contract.', 'swp', 'opt', 'All payments of the loan are matched by payments of the contract.'),
];

const FUTURES: Fact[] = [
  fact('Who buys currency futures gains when the currency rises.', 'Who buys currency futures gains when the currency falls.', 'The buyer has fixed a price. A higher market price is then a gain.'),
  fact('A tick is the smallest step by which the price of a future can move.', 'A tick is the smallest sum for which a future can be bought.', 'Value of one tick = size of the contract × smallest step.'),
  fact('An exporter who will receive dollars sells dollar futures.', 'An exporter who will receive dollars buys dollar futures.', 'If the dollar falls, the sold futures gain and make up for the loss on the receipt.'),
  fact('If a futures position loses, money may have to be paid in long before the hedged payment is due.', 'If a futures position loses, nothing has to be paid before the last day.', 'Losses are settled each day, and a margin that has shrunk too far must be filled up.'),
  fact('As futures come in whole contracts, a small part of a sum often stays without cover.', 'As futures can be cut to any size, no part of a sum stays without cover.', 'Sums and dates are fixed by the exchange.'),
  fact('The basis is the futures price less the spot rate.', 'The basis is the margin that has to be paid in.', 'It shrinks to nil by the last day of the contract, but not before.'),
  fact('Most hedgers close their futures and deal the currency itself with their bank.', 'Most hedgers wait for the delivery of the currency by the exchange.', 'Two separate deals: gain or loss on the futures, and a spot deal for the payment.'),
  fact('A futures hedge can bring a loss on the futures and still have worked as planned.', 'A futures hedge has failed if the futures bring a loss.', 'The loss is made up by the better rate of the payment itself. The sum of both counts.'),
];
const OPTIONS: Fact[] = [
  fact('A call on dollars puts a ceiling on what an importer pays.', 'A call on dollars puts a floor under what an importer pays.', 'Above the exercise price, the right to buy is used. Below it, the dollar is bought in the market.'),
  fact('A put on dollars protects an exporter against a falling dollar.', 'A put on dollars protects an exporter against a rising dollar.', 'It is a right to sell. A rising dollar is no danger for an exporter.'),
  fact('The premium belongs to the cost of the hedge even if the option lapses.', 'The premium is paid back if the option lapses.', 'It is the price of the right, and the right was there.'),
  fact('To compare an option with a forward contract, interest on the premium has to be added.', 'To compare an option with a forward contract, the premium is taken off the exercise price without interest.', 'The premium is paid today, the rest on the day of payment.'),
  fact('After the event, an option is never the best way: either the contract or no cover would have been better.', 'After the event, an option is always the best way, as it combines both advantages.', 'The premium has been paid in any case. It buys freedom from a bad surprise, and not the best result.'),
  fact('An option fits a sum that may never come.', 'A sold future fits a sum that may never come.', 'A future binds. If the sum does not come, it is an open bet.'),
  fact('A call with a higher exercise price costs less, but its ceiling is higher.', 'A call with a higher exercise price costs more, and its ceiling is lower.', 'The right to buy at a high price is worth less.'),
  fact('A right to buy pounds with rupees is at the same time a right to sell rupees for pounds.', 'A right to buy pounds with rupees is at the same time a right to sell pounds for rupees.', 'An exchange always has two sides. So the currency of the right must be named.'),
];
const SWAPS: Fact[] = [
  fact('In a currency swap, capital is usually exchanged at the start and back at the end at the same rate.', 'In a currency swap, capital is changed back at the spot rate of the last day.', 'So nobody gains or loses on the capital through the rate of exchange.'),
  fact('In an interest rate swap, the capital is only a figure for reckoning. In a currency swap, it usually changes hands.', 'In a currency swap, the capital is only a figure for reckoning. In an interest rate swap, it usually changes hands.', 'With one currency, handing the same sum to each other would be pointless.'),
  fact('Interest in a currency swap is paid in two currencies, so the sums are usually not set off.', 'Interest in a currency swap is set off, and only the difference in per cent is paid.', 'Setting off needs one currency. This is the rule in an interest rate swap.'),
  fact('A currency swap can turn a loan in dollars into a debt in rupees.', 'A currency swap pays off the first lender, so the loan in dollars ends.', 'The loan stays. The dollars from the partner serve it, and the firm itself pays rupees.'),
  fact('If the partner fails, a currency swap can cost more than an interest rate swap on the same sum.', 'If the partner fails, a currency swap costs nothing, as each side keeps its own currency.', 'The capital at the end is part of the contract, and its worth may have moved far.'),
  fact('Two borrowers can both save by a currency swap if each has a relative advantage in one currency.', 'Two borrowers can save by a currency swap only if each is the cheaper one in one currency.', 'One of them may be cheaper in both. It is enough that the gap between their rates differs in the two currencies.'),
  fact('A currency swap is worth nil at the start if it is made at market rates, and gains or loses worth later.', 'A currency swap keeps the same worth over its whole life.', 'Both rates of interest and the rate of exchange move.'),
  fact('A bank between the two borrowers takes a part of the saving, but also the risk that one of them fails.', 'A bank between the two borrowers adds to the saving of both.', 'Its margin is the price for finding a partner and for bearing the risk.'),
];

type Swap = 'cur' | 'int' | 'both' | 'no';
const SWAP: Record<Swap, Category> = {
  cur: { label: 'Only of a currency swap', means: 'Two currencies would have to be involved.', chosen: 'Said currency swap only.' },
  int: { label: 'Only of an interest rate swap', means: 'It would need one currency on both sides.', chosen: 'Said interest rate swap only.' },
  both: { label: 'Of both kinds of swaps', means: 'It would have to hold with one currency and with two.', chosen: 'Said both.' },
  no: { label: 'Of neither of them', means: 'It would have to contradict what every swap does.', chosen: 'Said neither.' },
};
const SWAPPED: Item<Swap>[] = [
  item('Capital usually changes hands at the start and at the end.', 'cur', 'both', 'With one currency there is no reason to hand over the capital.'),
  item('Its worth moves with the rate of exchange.', 'cur', 'both', 'One of its legs is in foreign money.'),
  item('A firm that has borrowed yen can turn this debt into rupees with it.', 'cur', 'int', 'The change is one of currency.'),
  item('Interest is paid in two currencies, so there is usually no setting off.', 'cur', 'int', 'Sums in two currencies cannot simply be taken off each other.'),
  item('Both sides reckon with one sum in one currency, which never changes hands.', 'int', 'cur', 'The capital serves only to work out interest.'),
  item('On each date, only the difference between a fixed and a floating rate on one sum is paid.', 'int', 'both', 'One currency allows setting off.'),
  item('A firm with a loan in rupees at a floating rate uses it to pay a fixed rate in rupees.', 'int', 'cur', 'The currency stays, only the kind of interest changes.'),
  item('Two borrowers can use it to share a gain from relative cost.', 'both', 'int', 'The gaps between their rates may differ between two kinds of interest as well as between two currencies.'),
  item('The firm goes on paying its own lender, who need not know of it.', 'both', 'cur', 'A swap is a separate contract next to the loan.'),
  item('Each side bears the risk that the other one fails.', 'both', 'cur', 'As long as it runs, one side owes something to the other.'),
  item('It is usually made outside an exchange, to fit the needs of two parties.', 'both', 'cur', 'Sum, dates and rates are agreed between them.'),
  item('It releases the firm from its debt to its first lender.', 'no', 'both', 'The loan stays. If the partner of the swap fails, the firm must still pay.'),
  item('The buyer pays a premium and may let it lapse.', 'no', 'both', 'This describes an option. A swap binds both sides.'),
  item('It is dealt in lots of fixed size, with a daily settlement by a clearing house.', 'no', 'int', 'This describes a future.'),
];

const SLIPS: Scene[] = [
  { stem: 'An importer owes US $ 1,00,000 in three months. To be safe against a dearer dollar, it sells dollar futures. What is wrong?', correct: 'It must buy futures: they gain when the dollar rises', wrong: [err('It must sell more futures, as one lot is too small', 'Kept the wrong side.', 'Each sold lot adds to the loss when the dollar rises.'), err('Nothing is wrong, as futures are always sold for cover', 'Took “to hedge” for “to sell”.', 'Who has to pay a currency fears its rise and buys futures.', true), err('It must sell a put, since a put brings a premium', 'Mixed up buying and selling a right.', 'A sold put binds the seller and gives no protection against a dearer dollar.')], why: 'The futures must gain when the payment becomes dearer.' },
  { stem: 'A firm covers a payment with bought futures. The dollar falls, and the futures lose ₹ 1,80,000. The board says: “The hedge has failed.” What is wrong?', correct: 'The payment has become cheaper by about the same sum', wrong: [err('The loss is only on paper and will not be paid', 'Forgot the daily settlement.', 'Losses on futures are paid in cash each day.'), err('The exchange pays the loss back when the bill is due', 'Invented a refund.', 'The clearing house passes losses on to those who gain.'), err('Nothing is wrong, as a hedge has to bring a gain', 'Judged one half only.', 'Futures and payment belong together. Their sum was to be fixed, and it was.', true)], why: 'A hedge fixes the sum of both parts. One of them always loses.' },
  { stem: 'Forward dollars cost ₹ 93.00. A call at ₹ 93.00 costs a premium of ₹ 1.20. A trainee says: “Same price, but the call has a chance as well. So the call is better.” What is wrong?', correct: 'With the call, a dollar can cost up to ₹ 94.20 and interest', wrong: [err('The call is worse in each case, as it costs a premium', 'Saw the premium only.', 'If the dollar falls far enough, the call beats the forward contract.', true), err('The premium is paid back if the call is not used', 'Took the premium for a deposit.', 'It is the price of the right and stays with the seller.'), err('A call is for exporters, so it cannot be used here', 'Mixed up call and put.', 'Who has to buy dollars needs a right to buy.')], why: 'The premium comes on top. The option wins only if the dollar falls by more than the premium with interest.' },
  { stem: 'A firm has offered goods to a buyer in Oslo for US $ 3,00,000 and will know in two months whether it has won. It sells dollar futures for the whole sum. What is wrong?', correct: 'If the offer fails and the dollar rises, the futures bring a loss', wrong: [err('Futures cannot be used for a sum in dollars from Norway', 'Looked at the country.', 'What counts is the currency, and not where the buyer lives.'), err('The futures should be bought, as dollars will come in', 'Turned the side round.', 'A receipt is covered by selling.', true), err('Nothing is wrong, as the futures can be closed at no cost', 'Overlooked the price.', 'They can be closed at any time, but at the price of that day.')], why: 'A sum that may never come calls for a right and not for a duty: a put on dollars.' },
  { stem: 'A currency swap over five years: capital of US $ 10,00,000 against ₹ 9,00,00,000. At the end a dollar costs ₹ 105. The finance head sets aside ₹ 10,50,00,000 to get the dollars back. What is wrong?', correct: 'The capital goes back at the first rate, for ₹ 9,00,00,000', wrong: [err('The capital is not handed back, only interest is paid', 'Took it for an interest rate swap.', 'In a currency swap the capital is exchanged back at the end.', true), err('The capital goes back at the average rate of five years', 'Invented an average.', 'The contract fixes the sums on the first day.'), err('Nothing is wrong, as the spot rate of the day counts', 'Used the spot rate.', 'Both sums stand in the contract. This is the protection that a swap gives.')], why: 'Both sums are fixed at the start, so the later rate does not touch the capital.' },
  { stem: 'A borrows rupees at 9% and dollars at 6%. B borrows rupees at 11% and dollars at 7%. A says: “I am cheaper in both, so B has nothing to offer me.” A needs dollars, B rupees. What is wrong?', correct: 'The gaps are 2% and 1%, so both can share a saving of 1%', wrong: [err('The gaps are 2% and 1%, so both can share a saving of 3%', 'Added the gaps.', 'Both gaps are in favour of A, so their difference counts.', true), err('A must borrow dollars and B rupees, each what it needs', 'Left out the exchange.', 'This is the way without a swap, and saves nothing.'), err('Nothing is wrong, as a swap needs two cheap borrowers', 'Looked at absolute cost.', 'It is enough that B is less behind in one currency than in the other.')], why: 'A is better by 2% in rupees and by 1% in dollars. So A borrows rupees, B dollars, and they swap.' },
  { stem: 'An importer bought 100 futures of US $ 1,000 at ₹ 92.50 and closed them at ₹ 94.00. It bought the dollars at the spot rate of ₹ 93.70. It reports a cost of ₹ 92.50 for each dollar. What is wrong?', correct: 'The cost is ₹ 92.20, as the basis was ₹ 0.30 at the end', wrong: [err('The cost is ₹ 93.70, as this rate was paid to the bank', 'Left out the futures.', 'They brought ₹ 1.50 for each dollar.', true), err('The cost is ₹ 95.20, as the futures cost ₹ 1.50 more', 'Took the gain for a loss.', 'Bought futures gain when their price rises.'), err('The cost is ₹ 92.80, as the last basis is added', 'Used the wrong sign.', '93.70 − 1.50 = 92.20. Spot lies below the futures price.')], why: '93.70 − (94.00 − 92.50) = 92.20. First futures price less last basis.' },
  { stem: 'An exporter holds a put on US $ 1,00,000 at ₹ 91. On the last day a dollar costs ₹ 93. The clerk uses the put, “because we have paid for it”. What is wrong?', correct: 'The dollars bring ₹ 2,00,000 more in the market', wrong: [err('The put can only be used if the dollar is above ₹ 91', 'Turned the right round.', 'It can be used at any rate, but it is worthwhile only below ₹ 91.'), err('Nothing is wrong, as the premium would be lost', 'Let a cost of the past decide.', 'The premium is gone in both cases. Only what comes in now counts.', true), err('The clerk should have sold the dollars to the exchange', 'Changed the partner only.', 'What matters is the rate, and the market pays ₹ 93.')], why: 'A right is used only if it is better than the market. The premium does not matter any more.' },
];

const TERMS: [string, string][] = [
  ['Tick', 'Smallest step of a futures price'],
  ['Margin', 'Money left with the clearing house as security'],
  ['Daily settlement', 'Gains and losses are paid each evening'],
  ['Basis', 'Futures price less spot rate'],
  ['Exercise price', 'Rate at which an option can be used'],
  ['Premium', 'Price of the right, paid at the start'],
  ['Call on dollars', 'Right to buy dollars'],
  ['Put on dollars', 'Right to sell dollars'],
  ['Currency swap', 'Exchange of capital and interest in two currencies'],
  ['Relative advantage', 'Being ahead by more in one market than in the other'],
];

const all: Template[] = [
  classifyTemplate({ id: 'R17.which-cover-fits', conceptId: 'c4', difficulty: 'easy', cats: COVERS, items: NEEDS, ask: 'Which cover fits?', hints: ['Will dollars be paid or received?', 'Is a fixed rate wanted, or a limit with a chance?'] }),
  classifyTemplate({ id: 'R17.which-contract-is-this', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: FEATURES, ask: 'Which contract is described?', hints: ['Is it made with a bank or on an exchange? Are both sides bound?'] }),
  tfTemplate({ id: 'R17.tf-currency-futures', conceptId: 'c1', difficulty: 'easy', facts: FUTURES, hints: ['Think of an importer who owes dollars.'] }),
  matchTemplate({ id: 'R17.match-terms-of-cover', conceptId: 'c1', difficulty: 'easy', intro: 'Match the terms with their meanings.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Sort them first: futures, options, swaps.'] }),
  statementsTemplate({ id: 'R17.three-statements-on-currency-options', conceptId: 'c5', difficulty: 'medium', about: 'cover with currency options', facts: OPTIONS, hints: ['What happens to the premium, and when is the right used?'] }),
  factTemplate({ id: 'R17.true-of-currency-swaps', conceptId: 'c7', difficulty: 'medium', about: 'currency swaps', facts: SWAPS, hints: ['Follow the capital: at the start, during the years and at the end.'] }),
  classifyTemplate({ id: 'R17.currency-swap-or-interest-rate-swap', conceptId: 'c8', difficulty: 'medium', cats: SWAP, items: SWAPPED, ask: 'Of which kind of swap is this true?', hints: ['Would it make sense with one currency? And with two?'] }),
  sceneTemplate({ id: 'R17.what-is-wrong-with-the-cover', conceptId: 'c6', difficulty: 'complex', scenes: SLIPS, hints: ['Work the case out yourself before you read the options.'] }),
];
export const wordTemplates: Template[] = all.map(twoMarks);
