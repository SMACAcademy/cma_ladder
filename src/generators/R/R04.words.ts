/** R04 word templates: who has the right and who the duty, terms, what moves a premium, and remarks that need correcting. */
import type { Template } from '../api';
import { REMARKS, USES } from './R04.scenes';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item } from './R04.shared';

type Side = 'buyCall' | 'writeCall' | 'buyPut' | 'writePut';
const SIDES: Record<Side, Category> = {
  buyCall: { label: 'Buyer of a call: may buy at the fixed price', means: 'This fits only someone who paid for the right to buy.', chosen: 'Took the person for the buyer of a call.' },
  writeCall: { label: 'Writer of a call: must sell at the fixed price if asked', means: 'This fits only someone who was paid and may be made to sell.', chosen: 'Took the person for the writer of a call.' },
  buyPut: { label: 'Buyer of a put: may sell at the fixed price', means: 'This fits only someone who paid for the right to sell.', chosen: 'Took the person for the buyer of a put.' },
  writePut: { label: 'Writer of a put: must buy at the fixed price if asked', means: 'This fits only someone who was paid and may be made to buy.', chosen: 'Took the person for the writer of a put.' },
};
const PEOPLE: Item<Side>[] = [
  item('Anvita paid ₹ 14 a share. If the share stands above ₹ 600 in June, Anvita will take the shares at ₹ 600. If not, Anvita will do nothing.', 'buyCall', 'writeCall', 'Anvita paid a premium and may take shares at a fixed price.'),
  item('A mill expects money in March and wants to buy shares of a supplier then. For a small sum it has made sure that it need not pay more than ₹ 250 a share.', 'buyCall', 'writePut', 'The mill has a top price for buying and paid for it.'),
  item('Farhan can lose at most the premium. The more the share rises above the exercise price, the more Farhan gains.', 'buyCall', 'writePut', 'A limited loss belongs to a buyer, and a gain from a rise belongs to a call.'),
  item('On the last day the share costs ₹ 90 more than the fixed price. Gurleen asks for the shares and sells them at once in the market.', 'buyCall', 'buyPut', 'Gurleen uses a right to buy below the market price.'),
  item('Ishaan received ₹ 9 a share. If the share is dear in June, someone else will decide whether Ishaan has to hand over 200 shares at ₹ 450.', 'writeCall', 'buyPut', 'Ishaan was paid and may have to deliver at a fixed price.'),
  item('Kavya owns no share of the company. After a jump of the share, Kavya has to buy 100 shares in the market and pass them on for much less.', 'writeCall', 'writePut', 'Kavya must sell at the fixed price: a call written without the shares.'),
  item('Whatever happens, Lobsang keeps ₹ 11 a share. A strong rise can cost Lobsang any sum.', 'writeCall', 'writePut', 'Only the writer of a call has a loss without limit from a rise.'),
  item('Meher hopes that the share stays below the fixed price, so that nobody asks for Meher’s shares. The money received would then be the whole gain.', 'writeCall', 'buyPut', 'Meher was paid and gains if the right to buy is not used.'),
  item('Nikhil holds 500 shares and fears a fall. For ₹ 7 a share Nikhil has made sure of a sale at ₹ 330, but may also keep the shares.', 'buyPut', 'writeCall', 'Nikhil paid for a lowest selling price.'),
  item('Pranali owns nothing of the company. If the share falls far below ₹ 800, Pranali will buy it cheaply and hand it over for ₹ 800.', 'buyPut', 'writeCall', 'Pranali has a right to sell at a fixed price and gains from a fall.'),
  item('Rehan can lose no more than the premium, and would gain most if the share became worthless.', 'buyPut', 'writeCall', 'A limited loss belongs to a buyer, and a gain from a fall belongs to a put.'),
  item('A pension fund pays each quarter so that its shares can be sold at a price known today, whatever the market does.', 'buyPut', 'writePut', 'The fund pays for a right to sell.'),
  item('Sanjana received ₹ 16 a share. If the share falls below ₹ 700, Sanjana may be made to take 100 shares at ₹ 700.', 'writePut', 'buyCall', 'Sanjana was paid and may have to buy.'),
  item('Tenzin would like to own the share at ₹ 420, below its price of today. While waiting, Tenzin takes ₹ 10 a share from someone who fears a fall.', 'writePut', 'buyCall', 'Tenzin is paid for the promise to buy at ₹ 420.'),
  item('A trader keeps the premium if the share stays where it is or rises. If the company fails, the trader must still pay the full fixed price for its shares.', 'writePut', 'writeCall', 'A duty to buy at a fixed price hurts when the share falls.'),
  item('An insurer of a kind: it takes a premium today and, after a fall of the share, pays the owner the fixed price for the shares.', 'writePut', 'writeCall', 'The owner sells to it at the fixed price, so it is bound to buy.'),
];

const TERMS: [string, string][] = [
  ['Premium', 'Sum that the buyer pays for the right, whether it is used or not'],
  ['Exercise price', 'Price fixed today at which the share may be bought or sold'],
  ['Expiry date', 'Last day on which the right can be used'],
  ['European option', 'Right that can be used on the last day only'],
  ['American option', 'Right that can be used on any day up to the last one'],
  ['Writer', 'Party that takes the premium and has to perform if asked'],
  ['Inner value', 'What the holder would gain by using the right at once, never below nil'],
  ['Time value', 'Part of the premium above what immediate use would bring'],
  ['Naked call', 'Call written by someone who does not hold the shares'],
  ['Covered call', 'Call written by someone who holds the shares'],
  ['Protective put', 'Right to sell bought by someone who holds the shares'],
  ['Contract size', 'Number of shares to which one contract refers'],
];

const RIGHTS: Fact[] = [
  fact('The buyer of an option may let it lapse.', 'The buyer of an option must use it on the last day.', 'The buyer has a right and no duty.'),
  fact('The writer of an option keeps the premium even if the option is used.', 'The writer of an option pays the premium back if the option is used.', 'The premium is the price of the promise itself.'),
  fact('A forward contract binds both parties, an option only its writer.', 'An option binds both parties, just as a forward contract does.', 'Only the buyer of an option can walk away.'),
  fact('A put becomes worth more to its holder when the share falls.', 'A put becomes worth more to its holder when the share rises.', 'A right to sell at a fixed price is worth more when the market price is low.'),
  fact('An American option may be used on any day up to expiry.', 'An American option may be used on the last day only.', 'The name tells when a right can be used, and not where it is traded.'),
  fact('With an option traded on an exchange, the premium is set by the market.', 'With an option traded on an exchange, the premium is fixed by the exchange.', 'The exchange lays down the exercise prices, the expiry dates and the contract size. Buyers and sellers settle the premium.'),
  fact('The gain of the buyer of an option is the loss of its writer.', 'Buyer and writer of an option can both gain at expiry.', 'The premium and the pay-off pass from one to the other, so both results add to nil.'),
  fact('An option traded on an exchange can be sold before expiry.', 'An option traded on an exchange has to be held until expiry.', 'Taking the opposite side of the same contract closes the position.'),
  fact('A fall of the share to nil is the worst case for the writer of a put.', 'The loss of the writer of a put has no limit at all.', 'A share cannot cost less than nil. So the loss ends at the exercise price less the premium, which is still a large sum.'),
  fact('A writer of options on an exchange has to deposit margin.', 'A buyer who has paid the premium in full has to deposit margin like a writer.', 'Only the writer still owes something. The buyer has paid and has no duty left.'),
  fact('An option whose premium is ₹ 20 can cost its buyer ₹ 20 a share and no more.', 'An option whose premium is ₹ 20 can cost its buyer any sum if the share moves the wrong way.', 'The buyer lets the option lapse, so only the premium is lost. But all of it can be lost.'),
  fact('The same share can have many options, with different exercise prices and expiry dates.', 'A share can have only one call and one put at a time.', 'An exchange lists a whole row of exercise prices for each expiry date.'),
];

/** What a change does to a premium, with all else unchanged. */
const MOVES: Fact[] = [
  fact('A call becomes dearer when the share price rises.', 'A call becomes cheaper when the share price rises.', 'The right to buy at a fixed price is worth more when the share is worth more.'),
  fact('Of two calls that differ only in the exercise price, the one with the lower price is dearer.', 'Of two calls that differ only in the exercise price, the one with the higher price is dearer.', 'It is better to be allowed to buy for less.'),
  fact('Of two puts that differ only in the exercise price, the one with the higher price is dearer.', 'Of two puts that differ only in the exercise price, the one with the lower price is dearer.', 'It is better to be allowed to sell for more.'),
  fact('If larger swings of the share are expected, calls and puts both become dearer.', 'If larger swings of the share are expected, calls become dearer and puts cheaper.', 'The holder gains from a large move in one direction and loses only the premium in the other.'),
  fact('A higher risk-free rate raises the value of a call.', 'A higher risk-free rate lowers the value of a call.', 'The exercise price is paid later, so it weighs less in money of today.'),
  fact('A higher risk-free rate lowers the value of a put.', 'A higher risk-free rate raises the value of a put.', 'The exercise price is received later, so it is worth less today.'),
  fact('A large dividend before expiry lowers the value of a European call.', 'A large dividend before expiry raises the value of a European call.', 'The share falls when it goes ex dividend, and the holder of the call does not receive the dividend.'),
  fact('Of two American options that differ only in the expiry date, the later one is never worth less.', 'Of two American options that differ only in the expiry date, the later one is often worth less.', 'Whoever holds the longer one can do all that the holder of the shorter one can do, and more.'),
  fact('On the day of expiry, an option has no time value left.', 'On the day of expiry, an option has its highest time value.', 'Nothing can change any more, so only the inner value counts.'),
  fact('For a given share, the time value is highest when the option is at the money.', 'For a given share, the time value is highest when the option is deep in the money.', 'There it is most uncertain whether the option will be used.'),
  fact('An option out of the money can still have a premium above nil before expiry.', 'An option out of the money has a premium of nil until the share passes the exercise price.', 'The share may still move far enough before the last day. Buyers pay for this chance.'),
  fact('A European put deep in the money can be worth less than its inner value.', 'A European put can never be worth less than its inner value.', 'The holder has to wait for the exercise price. Its present value counts, not the full sum.'),
];

type Way = 'callUp' | 'putUp' | 'bothUp' | 'bothDown';
const WAYS: Record<Way, Category> = {
  callUp: { label: 'The call gains and the put loses', means: 'This fits a change that makes buying at the fixed price more attractive.', chosen: 'Took the change for one that helps the call.' },
  putUp: { label: 'The call loses and the put gains', means: 'This fits a change that makes selling at the fixed price more attractive.', chosen: 'Took the change for one that helps the put.' },
  bothUp: { label: 'Both the call and the put gain', means: 'This fits larger swings or, for American options, more time.', chosen: 'Took the change for one that helps every holder.' },
  bothDown: { label: 'Both the call and the put lose', means: 'This fits smaller swings or, for American options, less time.', chosen: 'Took the change for one that hurts every holder.' },
};
const CHANGES: Item<Way>[] = [
  item('A paint maker reports high profits, and its share jumps from ₹ 520 to ₹ 560. Nobody expects larger swings than before.', 'callUp', 'bothUp', 'A higher share price helps the right to buy and hurts the right to sell.'),
  item('Two pairs of options differ only in their exercise price. An investor moves from the pair at ₹ 500 to the pair at ₹ 480.', 'callUp', 'putUp', 'Buying for less is better, and selling for less is worse.'),
  item('The risk-free rate goes up by two points. The share price does not move.', 'callUp', 'putUp', 'The exercise price weighs less in money of today. This helps the one who pays it and hurts the one who receives it.'),
  item('A company calls off a large dividend that was due before expiry. The share price does not move.', 'callUp', 'putUp', 'The fall on the ex dividend day will not come. This helps the call and hurts the put.'),
  item('A fire closes a factory. The share drops from ₹ 340 to ₹ 310. Expected swings stay the same.', 'putUp', 'bothDown', 'A lower share price helps the right to sell and hurts the right to buy.'),
  item('Two pairs of options differ only in their exercise price. An investor moves from the pair at ₹ 300 to the pair at ₹ 320.', 'putUp', 'callUp', 'Selling for more is better, and buying for more is worse.'),
  item('The risk-free rate falls by a point and a half. The share price does not move.', 'putUp', 'callUp', 'The exercise price weighs more in money of today. This helps the one who receives it.'),
  item('A company with much cash announces a special dividend that will be paid before expiry. The share price does not move today.', 'putUp', 'callUp', 'The share will fall when it goes ex dividend, and holders of options do not get the dividend.'),
  item('A court will soon decide on the main patent of a drug maker. The share could jump or crash. Today its price has not moved.', 'bothUp', 'callUp', 'Larger swings help every holder, since the loss ends at the premium.'),
  item('A steady water company buys a firm that drills for oil. Its share price stays the same, but larger swings are expected from now on.', 'bothUp', 'putUp', 'Volatility goes up, and both rights gain from it.'),
  item('An investor holds American options that end in one month and compares them with a pair that ends in four months. All else is equal. The investor moves to the later pair.', 'bothUp', 'callUp', 'With more time, an American option can do all that the shorter one can, and more.'),
  item('Elections are called. Traders now expect wild markets for months. The share itself has not moved.', 'bothUp', 'bothDown', 'Higher expected volatility makes both rights dearer.'),
  item('A long fight between two owners ends with a contract. The share price is the same as last week, but much smaller swings are expected.', 'bothDown', 'putUp', 'Volatility goes down, and both rights lose from it.'),
  item('A budget speech brings no surprise. The share closes where it opened, and the nervous mood of the last weeks is gone.', 'bothDown', 'callUp', 'Lower expected volatility makes both rights cheaper.'),
  item('Three weeks pass. The share price, the rate and the expected swings are as before. The options are American and still have a month to run.', 'bothDown', 'putUp', 'Less time is left, so part of the time value has gone.'),
  item('A mining firm sells its risky pits and now only rents out land. The share price has not moved, but it will be far calmer.', 'bothDown', 'bothUp', 'A calmer share makes both rights cheaper.'),
];

const words: Template[] = [
  classifyTemplate({ id: 'R04.who-holds-which-right-or-duty', conceptId: 'c1', difficulty: 'easy', cats: SIDES, items: PEOPLE, ask: 'Which side of which option is this?', hints: ['Did the person pay or receive the premium? Would shares be bought or sold at the fixed price?'] }) as Template,
  matchTemplate({ id: 'R04.match-option-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with what it stands for.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Sort the terms first: a sum of money, a date, a party, or a position?'] }) as Template,
  factTemplate({ id: 'R04.true-of-rights-and-duties', conceptId: 'c1', difficulty: 'easy', about: 'options', facts: RIGHTS, hints: ['One side has a right, the other a duty.'] }) as Template,
  classifyTemplate({ id: 'R04.which-way-do-premiums-move', conceptId: 'c6', difficulty: 'medium', cats: WAYS, items: CHANGES, ask: 'What happens to the value of a call and a put on this share?', conventions: ['All that is not mentioned stays the same. Unless the question says otherwise, the options are European.'], hints: ['Does the change make a share, a wait or a swing worth more?'] }) as Template,
  statementsTemplate({ id: 'R04.three-statements-on-premiums', conceptId: 'c6', difficulty: 'medium', about: 'the value of options before expiry, all else being equal', facts: MOVES, hints: ['Ask for each change: does the holder of the right gain from it?'] }) as Template,
  tfTemplate({ id: 'R04.tf-what-moves-a-premium', conceptId: 'c6', difficulty: 'medium', facts: MOVES, hints: ['All else stays the same. Think of the holder of the right.'] }) as Template,
  sceneTemplate({ id: 'R04.what-is-wrong-with-the-remark', conceptId: 'c5', difficulty: 'complex', scenes: REMARKS, hints: ['Think of the worst case for the person who speaks.'] }) as Template,
  sceneTemplate({ id: 'R04.advice-on-first-uses', conceptId: 'c8', difficulty: 'complex', scenes: USES, hints: ['What does the person hold, what is feared, and who would pay whom?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
