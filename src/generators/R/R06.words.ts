/** R06 word templates: the two baskets, copies of positions, facts on trees and early use, and remarks to correct. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R04.shared';

type Copy = 'share' | 'loan' | 'call' | 'put';
const COPIES: Record<Copy, Category> = {
  share: { label: 'The share itself', means: 'This fits a mixture that moves with the share in both directions.', chosen: 'Took the mixture for the share.' },
  loan: { label: 'A deposit without risk', means: 'This fits a mixture that brings the same sum at every share price.', chosen: 'Took the mixture for a deposit.' },
  call: { label: 'A call bought', means: 'This fits a mixture that gains from a rise and has a floor.', chosen: 'Took the mixture for a call.' },
  put: { label: 'A put bought', means: 'This fits a mixture that gains from a fall and has a limited loss.', chosen: 'Took the mixture for a put.' },
};
const MIXED: Item<Copy>[] = [
  item('Buy a call, write a put, and put the present value of the exercise price in the bank.', 'share', 'call', 'Call − put + present value of X = share.'),
  item('A dealer may not hold shares. The dealer buys a call, writes a put and lends money, so that the result follows the share rupee by rupee.', 'share', 'loan', 'The bought call gives the rises, the written put the falls.'),
  item('Above the exercise price the call brings the rise, below it the written put costs the fall. The deposit covers the exercise price.', 'share', 'loan', 'Together they follow the share at every price.'),
  item('Buy a share and a put on it, and write a call with the same exercise price.', 'loan', 'share', 'Share + put − call = present value of X. On the last day the sum is always X.'),
  item('A trader holds shares, has the right to sell them at ₹ 400 and must hand them over at ₹ 400 if asked. All ends in March.', 'loan', 'share', 'Whatever the share does, ₹ 400 come in.'),
  item('Someone without shares wants a sure sum in June. The person buys share and put and writes a call, all for the same exercise price and date.', 'loan', 'put', 'The put replaces what the share lacks, and the call gives away what it has too much.'),
  item('Buy a share and a put on it, and borrow the present value of the exercise price.', 'call', 'share', 'Put + share − present value of X = call.'),
  item('An owner of shares protects them with puts and has paid for the shares with a loan as large as the present value of the exercise price.', 'call', 'loan', 'The rise stays open, the fall is cut off, and the loan takes the exercise price away.'),
  item('A share, a floor under it, and a debt of the size of this floor on the last day.', 'call', 'put', 'What is left is the rise above the floor.'),
  item('Hold a part of a share, financed largely by a loan, and add to it as the share rises, cut it as the share falls. All options with a floor are ruled out.', 'call', 'share', 'A part of a share and a loan, adjusted at each step, is the copy of a call on a tree.'),
  item('Sell a share short, buy a call on it, and lend the present value of the exercise price.', 'put', 'loan', 'Call + present value of X − share = put.'),
  item('A short seller buys a call against a rise and keeps a deposit equal to the exercise price on the last day.', 'put', 'call', 'A fall brings a gain. After a rise the call and the deposit pay for the share.'),
  item('Sell a part of a share short and lend money. After a fall sell more, after a rise buy some back.', 'put', 'call', 'A short position and a deposit, adjusted at each step, is the copy of a put on a tree.'),
  item('The mixture brings ₹ 60 if the share ends ₹ 60 below the exercise price, and nothing if it ends above. It holds a call, a deposit and a share sold short.', 'put', 'call', 'This is the pay-off of a put.'),
];

const TERMS: [string, string][] = [
  ['Put-call parity', 'Link between the prices of a call and a put on one share with one exercise price and date'],
  ['Arbitrage', 'Buying cheap and selling dear at the same moment, without risk and without own money'],
  ['Replicating portfolio', 'Shares and a loan that bring as much as the option in every case'],
  ['Hedge ratio', 'Number of shares that offset one option over the next step'],
  ['Risk-neutral chance', 'Probability with which the share would earn just the risk-free rate'],
  ['Up factor', 'Number by which the price is multiplied after a rise'],
  ['Synthetic share', 'Call bought, put written and money lent'],
  ['Conversion', 'Share and put bought, call written, all with one exercise price'],
  ['Reversal', 'Share sold short, put written, call bought'],
  ['Node', 'Point of a tree at which the price of the share and the value of the option are noted'],
  ['Early exercise', 'Use of an American option before its last day'],
  ['Continuous compounding', 'Interest that is added at every moment, with the factor e to the power of rate times time'],
];

const PARITY: Fact[] = [
  fact('Put-call parity holds for European options.', 'Put-call parity holds as an equation for American options too.', 'If one side can use its option early, the two baskets need not be equal on the last day.'),
  fact('Both options in parity must have the same exercise price and the same last day.', 'The options in parity may have different last days.', 'Only then are the two baskets worth the same on the last day, whatever the share does.'),
  fact('Parity does not need a forecast of the share price.', 'Parity holds only if investors expect the share to rise at the risk-free rate.', 'It rests on two baskets with equal worth on the last day. No view is needed.'),
  fact('If call and put cost the same, the share costs as much as the present value of the exercise price.', 'If call and put cost the same, the share costs as much as the exercise price itself.', 'Without a dividend, call − put = share − present value of X. The left side is then nil.'),
  fact('A dividend before the last day lowers the call that belongs to a given put.', 'A dividend before the last day raises the call that belongs to a given put.', 'The present value of the dividend is taken off the share price in the equation.'),
  fact('If the call basket is dearer, a dealer writes the call and buys the put and the share.', 'If the call basket is dearer, a dealer buys the call and writes the put.', 'The dear basket is sold and the cheap one is bought.'),
];
const TREE: Fact[] = [
  fact('On a tree the value of an option does not need the real chance of a rise.', 'On a tree a higher real chance of a rise makes a call worth more.', 'The view of the market is already in the share price. The copy of the option costs the same whatever anyone expects.'),
  fact('The copy of a call consists of shares bought with the help of a loan.', 'The copy of a call consists of shares sold short and money lent.', 'A call gains with the share, and its copy is paid for in part with borrowed money.'),
  fact('The number of shares in the copy changes from step to step.', 'The number of shares in the copy stays the same up to the last day.', 'It is worked out anew at each point of the tree. This is called rebalancing.'),
  fact('With risk-neutral chances, sums are discounted at the risk-free rate.', 'With risk-neutral chances, sums are discounted at the return that investors want on the share.', 'The two belong together. A risky rate goes with real chances.'),
  fact('The growth without risk must lie between the down factor and the up factor.', 'The growth without risk may be above the up factor.', 'Otherwise a loan would beat the share in both cases, and there would be a sure gain.'),
  fact('More and shorter steps bring the tree closer to the Black-Scholes value.', 'More and shorter steps move the tree away from the Black-Scholes value.', 'For European options the formula is the limit of a tree with very many steps, if the factors fit the volatility.'),
];
const EARLY: Fact[] = [
  fact('An American call on a share without dividend should not be used early.', 'An American call on a share without dividend should be used as soon as it is in the money.', 'A sale brings the time value too, and the exercise price can be paid later.'),
  fact('It can pay to use an American put early.', 'It never pays to use an American put early.', 'If the put is deep in the money, the interest on the exercise price can be worth more than the time value.'),
  fact('An American put is worth at least as much as a European one with the same terms.', 'An American put is worth less than a European one with the same terms.', 'The right to use it early can be left alone. So it cannot do harm.'),
  fact('An American call may be used just before a share goes ex dividend.', 'An American call is never used before a dividend.', 'The holder of the share gets the dividend, the holder of the call does not. A large dividend can tip the scale.'),
  fact('On a tree, early use is tested at every point before the end.', 'On a tree, early use is tested on the last day only.', 'At each point the higher of two sums is noted: use now, or keep.'),
  fact('Without a dividend, an American call on a tree is worth as much as a European one.', 'Without a dividend, an American call on a tree is worth more than a European one.', 'At every point keeping the call is worth at least as much as using it.'),
];

const scene = (stem: string, correct: string, why: string, a: [string, string, string], b: [string, string, string], c: [string, string, string]): Scene => ({
  stem, correct, why, wrong: [err(a[0], a[1], a[2], true), err(b[0], b[1], b[2]), err(c[0], c[1], c[2])],
});
const SCENES: readonly Scene[] = [
  scene('“Call ₹ 40, put ₹ 25, share ₹ 500, exercise price ₹ 500. Call and put should cost the same, as the share is at the money. So the call is too dear.” What is right?',
    'The prices fit if ₹ 500 due on the last day is worth ₹ 485 today', 'Call − put = share − present value of X. With 500 − 485 = 15 the prices fit.',
    ['The call is ₹ 15 too dear, since both options are at the money', 'Left out the interest.', 'The holder of the call pays ₹ 500 later, the holder of the put receives it later.'],
    ['The put is ₹ 15 too cheap, since a fall is as likely as a rise', 'Argued with chances.', 'Parity does not use them.'],
    ['Nothing can be said without the volatility of the share', 'Asked for more than is needed.', 'Volatility moves both options alike. Their difference is fixed by parity.']),
  scene('“I expect the share to rise with 80%, so I put 80% into the tree and find that the call is worth twice its price. I must buy.” What is right?',
    'The forecast does not belong in the tree, so nothing follows from the result', 'The tree discounts at the risk-free rate. This fits only the chance with which the share itself earns that rate.',
    ['The forecast is right in the tree, but the result must be discounted at a higher rate', 'Repaired one half of the mistake.', 'Nobody knows the right risky rate for an option. It changes at each point.'],
    ['The sure gain can be earned by buying the call and selling the share', 'Took a view for an arbitrage.', 'The gain depends on the forecast. It is not sure.'],
    ['The tree must be wrong, since a call can never cost half of what it is worth to a buyer', 'Blamed the tool.', 'The tree is fine. The chance put into it was not.']),
  scene('A dealer finds the call basket ₹ 3 dearer than the put basket. The dealer’s own costs for four trades are ₹ 4 a share. What should the dealer do?',
    'Nothing, since the costs are higher than the gap', 'Parity holds within a band given by dealing costs and the charge for borrowing shares.',
    ['Write the call, buy put and share, and earn ₹ 3 without risk', 'Left out the costs.', '₹ 3 less ₹ 4 is a loss.'],
    ['Buy the call and write the put, and earn ₹ 3 without risk', 'Traded the wrong way and left out the costs.', 'The dear basket would have to be sold.'],
    ['Wait, since the gap is sure to grow', 'Took a gap for a trend.', 'Nothing says that it will grow.']),
  scene('Parity seems broken: call ₹ 30, put ₹ 28, share ₹ 610, present value of the exercise price ₹ 590. A dividend of ₹ 18 will be paid in a month. What is right?',
    'Parity holds, since the present value of the dividend explains the gap', '30 + 590 = 620. 28 + 610 = 638. The dividend is worth about ₹ 18 today, and 638 − 18 = 620.',
    ['The put basket is ₹ 18 too dear, and selling it brings a sure gain', 'Forgot the dividend.', 'Whoever sells the share short has to pay the dividend to its owner.'],
    ['The call is ₹ 18 too dear, and writing it brings a sure gain', 'Turned the gap round.', 'The call basket is the cheaper one.'],
    ['Parity cannot be used for shares that pay a dividend', 'Gave up too soon.', 'It can, once the present value of the dividend is taken off the share.']),
  scene('“My American put is ₹ 90 in the money and quoted at ₹ 90. The share is almost worthless. I will wait, since options should never be used early.” What is right?',
    'Use it now: there is little more to gain, and the money earns interest', 'The rule against early use is for calls on shares without dividend. For a put deep in the money there is hardly anything left to wait for.',
    ['Wait: the time value is lost if an option is used early', 'Used a rule for calls.', 'The quote shows that there is no time value left.'],
    ['Wait: the exercise price grows with interest until the last day', 'Turned the interest round.', 'The exercise price is fixed. It earns interest only once it has been received.'],
    ['Use it now: an American option must be used as soon as it is in the money by a large sum', 'Took a right for a duty.', 'It may be used. Here it is also best.']),
  scene('Two analysts value the same European call on a tree. One uses a copy of shares and a loan, the other risk-neutral chances. They get ₹ 21.40 and ₹ 24.10. What follows?',
    'One of them has made a slip, since both ways must give the same value', 'The chance is only a short way to write the cost of the copy.',
    ['Both are right, and the average of ₹ 22.75 is best', 'Averaged a mistake.', 'The two ways are one calculation in two forms.'],
    ['The copy is right, since chances are always estimates', 'Took a pricing tool for an estimate.', 'The risk-neutral chance follows from the moves and the rate.'],
    ['The chances are right, since a copy leaves risk out', 'Misread the copy.', 'The copy matches the option in every case. That is why its cost is the value.']),
  scene('A dealer has written a call and holds the copy of it: 0.6 shares and a loan. The share rises in the first of two periods. What has to be done now?',
    'Work out the number of shares again and buy more with a larger loan', 'After a rise the call moves more closely with the share. The purchase is paid for by borrowing, so no own money is needed.',
    ['Nothing, since the copy was exact on the first day', 'Took the copy for fixed.', 'It is exact for one step only.'],
    ['Sell shares and repay a part of the loan, since a rise has made the copy too large', 'Went the wrong way.', 'The number of shares for a call grows with the share price.'],
    ['Buy back the call, since a copy with a loan cannot be kept over two periods', 'Gave up too soon.', 'It can be kept, if it is adjusted at each step.']),
  scene('An exam question gives a rate of “8% a year, compounded continuously” and options of six months. A student uses 1 ÷ 1.04 for the present value. What is right?',
    'Use e to the power of −0.04, which is 0.9608 and not 0.9615', 'The way of compounding is part of the rate. The gap is small, but the answer changes.',
    ['Use 1 ÷ 1.08, since the rate is for a year', 'Forgot the time.', 'The options run for half a year only.'],
    ['Use e to the power of −0.08, since the rate is for a year', 'Forgot the time.', 'Rate times time is 0.08 × 0.5 = 0.04.'],
    ['Leave the student’s factor, since both ways mean the same', 'Took small for nil.', 'They differ, and the question has said which one to use.']),
  scene('A tree has an up factor of 1.10, a down factor of 1.03 and a risk-free growth of 1.02 for each period. What is wrong with it?',
    'The share beats the deposit in both cases', 'Borrow at 2% and buy the share: it grows by 3% at least. The risk-neutral chance would be below nil.',
    ['The chances of rise and fall are not given', 'Asked for figures that are not needed.', 'A tree is valued without real chances.'],
    ['The down factor must be one divided by the up factor', 'Took a common choice for a rule.', 'Many trees are built this way, but they need not be.'],
    ['The risk-free growth must be above both factors', 'Turned the rule round.', 'It has to lie between them.']),
  scene('“A call costs ₹ 18. My tree says ₹ 23. So I buy it and simply wait. The ₹ 5 are mine for sure.” What is missing?',
    'The cover: without selling the copy, all depends on the share', 'Only call bought and copy sold together bring the ₹ 5 in every case, and only if the factors of the tree are right.',
    ['Nothing: a call that costs less than its value rises to it by the last day', 'Took value for a promise.', 'On the last day the call may well be worth nothing.'],
    ['A second call, to double the sure gain', 'Doubled a bet.', 'Without cover there is no sure gain to double.'],
    ['The time value, which has to be added to the ₹ 5', 'Counted it twice.', 'The value from the tree holds it already.']),
  scene('European options on a share, all for the same exercise price of ₹ 300 and date: the call costs ₹ 26, the put ₹ 14. A client wants to sell the share in the future at a price fixed today, without paying anything now. Which options do this, and what happens to the ₹ 12?',
    'Write the call and buy the put: the client receives ₹ 12 and sells at ₹ 300 on the last day', 'This is a sale at a fixed date. The ₹ 12 are the difference between the share price and the present value of ₹ 300.',
    ['Buy the call and write the put: the client pays ₹ 12 and sells at ₹ 300 on the last day', 'Built a purchase.', 'A bought call and a written put make the client buy at ₹ 300.'],
    ['Buy the put only: the client pays ₹ 14 and must sell at ₹ 300 on the last day', 'Took a right for a duty.', 'The put gives a right, and it costs money now.'],
    ['Write the call and buy the put: the client receives ₹ 12 as a sure gain', 'Took a fair price for a gift.', 'The share is worth more today than the present value of ₹ 300. The ₹ 12 make up for it.']),
  scene('A bank writes a put that is not traded anywhere. How can it use a tree to protect itself?',
    'Sell shares short and lend money as in the copy, and adjust at each step', 'The copy of a put brings what the bank has to pay, after a rise and after a fall.',
    ['Buy shares with a loan, in the amounts of the copy, and hold them to the end', 'Took the copy of a call.', 'After a fall the bank would lose on the put and on the shares.'],
    ['Buy as many shares as the put refers to', 'Doubled the risk.', 'Both the written put and the shares lose from a fall.'],
    ['Do nothing, since the tree shows that the premium of the put is a fair one', 'Took a fair price for safety.', 'A fair premium does not cover a large fall.']),
];

const words: Template[] = [
  matchTemplate({ id: 'R06.match-terms-of-pricing', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Which terms belong to parity, and which to a tree?'] }) as Template,
  classifyTemplate({ id: 'R06.what-does-the-mixture-copy', conceptId: 'c1', difficulty: 'easy', cats: COPIES, items: MIXED, ask: 'Which position does this mixture copy?', conventions: ['The options are European, on one share, with one exercise price and one last day.'], hints: ['What does the mixture bring after a large rise, and what after a large fall?'] }) as Template,
  factTemplate({ id: 'R06.true-of-parity-and-trees', conceptId: 'c2', difficulty: 'easy', about: 'the value of options', facts: [...PARITY, ...TREE], hints: ['Think of the copy: what does it cost, and does a forecast change this?'] }) as Template,
  statementsTemplate({ id: 'R06.three-statements-on-trees', conceptId: 'c5', difficulty: 'medium', about: 'valuing options on a tree', facts: [...TREE, ...EARLY], hints: ['Which chance goes with which rate? Who may use an option when?'] }) as Template,
  tfTemplate({ id: 'R06.tf-on-early-use-and-parity', conceptId: 'c7', difficulty: 'medium', facts: [...EARLY, ...PARITY], hints: ['What is gained and what is lost by using the option today?'] }) as Template,
  sceneTemplate({ id: 'R06.what-is-wrong-with-the-reasoning', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Compare what two baskets bring on the last day, then what they cost today.'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
