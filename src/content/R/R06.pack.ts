/**
 * R06 Put-call parity and the binomial tree: the topic pack. Two equal baskets, the four prices, mispricing and the
 * arbitrage, the copy of an option, risk-neutral chances, two periods, puts and early use.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { tree } from './R06.drawing';

const T = 'R06';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Two baskets with equal worth', oneLiner: 'Call with a deposit, and share with a put: on the last day both are worth the higher of share price and exercise price.', links: ['c2'] },
  { id: 'c2', title: 'Put-call parity', oneLiner: 'Call + present value of X = put + share, less the present value of dividends.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Arbitrage when parity is broken', oneLiner: 'Sell the dear basket, buy the cheap one, and keep the difference without risk.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Copying an option with shares and a loan', oneLiner: 'Delta shares and a loan pay what the option pays. So they must cost the same.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Risk-neutral chances', oneLiner: 'The chance at which the share earns just the risk-free rate gives the value of the option in one line.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Trees with two periods', oneLiner: 'Fill in the prices from left to right, the values from right to left.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Puts and early use', oneLiner: 'An American put may be worth more used than kept. Test this at every point of the tree.', links: ['c6', 'c2'] },
];

const drawing = tree([
  [{ share: 'Share ₹ 500', option: 'Put ₹ 61.13' }],
  [{ share: 'Share ₹ 600', option: 'Put ₹ 5.88' }, { share: 'Share ₹ 450', option: 'Put ₹ 100', note: 'use it here' }],
  [{ share: 'Share ₹ 720', option: 'Put ₹ 0' }, { share: 'Share ₹ 540', option: 'Put ₹ 10' }, { share: 'Share ₹ 405', option: 'Put ₹ 145' }],
], ['Today', 'After 3 months', 'After 6 months'], ['0.4', '0.6']);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A share costs ₹ 300. The present value of the exercise price is ₹ 290. A European put costs ₹ 12. What should the European call with the same terms cost? No dividend is due.',
    hints: ['Call + present value of X = put + share.'],
    working: '12 + 300 − 290 = 22.',
    explanation: '₹ 22. With the deposit of ₹ 290 the call basket then costs ₹ 312, as much as put and share.',
    choices: [
      ['₹ 2', 'Exchanged share and exercise price.', 'The share stands on the side of the put.', 'key'],
      ['₹ 12', 'Set call and put equal.', 'They are equal only if the share costs as much as the present value of X.'],
      '₹ 22',
      ['₹ 10', 'Left out the put.', 'The call is worth the put and the difference of ₹ 10.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example the share goes to ₹ 600 or ₹ 450. Suppose everybody now thinks that the rise has a chance of 80%, and the share still costs ₹ 500. What happens to the value of the call of ₹ 35.29?',
    hints: ['Does the cost of the copy, 0.6 shares less a loan of ₹ 264.71, change?'],
    working: 'Copy: 0.6 × 500 − 264.71 = 35.29, as before.',
    explanation: 'Nothing, as long as the share price, its two possible moves and the rate stay the same. The copy costs what it did before.',
    choices: [
      'It stays at ₹ 35.29',
      ['It rises to 0.8 × 90 ÷ 1.02 = ₹ 70.59', 'Put a real chance into the formula.', 'A real chance does not go with the risk-free rate.', 'key'],
      ['It rises, but one cannot say by how much', 'Expected a better view to help.', 'A better view would show in the share price. This has not moved.'],
      ['It falls, since the put becomes less likely to be used', 'Mixed up the two options.', 'The call has its own copy, whose cost is unchanged.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A price without a forecast**',
      'How much is an option worth? You might think that you first need to know where the share will go. This topic shows two ways that need no forecast at all. Both use one idea: **two things that will be worth the same on the last day must cost the same today.** Otherwise dealers buy the cheap one, sell the dear one, and earn a gain without risk. This is called **arbitrage**.',
      '',
      '**Two baskets.** Take a European call and a European put on one share, with one exercise price X and one last day.',
      '- Basket 1: the **call** and a **deposit** that grows to X.',
      '- Basket 2: the **share** and the **put**.',
      '',
      'If the share ends above X, basket 1 uses the call and holds a share; basket 2 holds the share too. If it ends below X, basket 1 has the deposit X; basket 2 sells the share for X with the put. So both are always worth the **higher of share price and X**.',
      '',
      '**Put-call parity:** call + present value of X = put + share.',
      '- Rate compounded **yearly**: present value of X = X ÷ (1 + r)^t.',
      '- Rate compounded **continuously**: present value of X = X × e^(−r × t).',
      '- **Simple interest** for a part of a year, as some exam papers use it: present value of X = X ÷ (1 + r × t).',
      '- The three ways differ a little. Use the one that the question names, and keep to it in the whole answer.',
      '- **Dividend** due before the last day: take its present value off the share, since the holder of the call does not get it.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a call that is too dear',
    md: [
      'A share costs ₹ 500. European options with X = ₹ 500 end in six months. The put costs ₹ 22, the call ₹ 46. The rate is 8% a year, compounded continuously. So ₹ 1 grows to e^0.04 = 1.0408, and ₹ 1 due in six months is worth e^−0.04 = 0.9608 today.',
      '',
      '**Test:** basket 1 costs 46 + 500 × 0.9608 = **₹ 526.40**. Basket 2 costs 22 + 500 = **₹ 522**. Parity asks for a call of 22 + 500 − 480.40 = **₹ 41.60**. The call is ₹ 4.40 too dear.',
      '',
      '**Trade:** sell the dear basket, that is, write the call and borrow. Buy the cheap one, that is, the share and the put. The table shows each cash flow. No own money is used, and **₹ 4.58 is left at any share price**.',
      '',
      'If the put side is too dear, turn everything round: write the put, sell the share short, buy the call and lend.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Cash flows of the arbitrage, for one share (₹)',
      head: ['Step', 'Today', 'Share ends at 430', 'Share ends at 580'],
      rows: [
        ['Buy the share', '−500.00', '+430.00', '+580.00'],
        ['Buy the put', '−22.00', '+70.00', '0'],
        ['Write the call', '+46.00', '0', '−80.00'],
        ['Borrow 476, repay 476 × 1.0408', '+476.00', '−495.42', '−495.42'],
        ['Together', '0', '+4.58', '+4.58'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'From one step to a whole tree',
    steps: [
      { title: 'One period: draw the two cases', md: 'A share at ₹ 500 can rise by 20% to ₹ 600 or fall by 10% to ₹ 450 in three months. The rate is 2% for this period. A European call at ₹ 510 will pay **₹ 90** or **nothing**.' },
      { title: 'Copy the option', md: 'Shares for each call = difference of the pay-offs ÷ difference of the prices = 90 ÷ 150 = **0.6**. This is the **delta** or hedge ratio. After a fall the shares bring 0.6 × 450 = ₹ 270, so a loan of 270 ÷ 1.02 = **₹ 264.71** can be repaid. After a rise 0.6 × 600 − 270 = ₹ 90, just like the call. Value: 0.6 × 500 − 264.71 = **₹ 35.29**.' },
      { title: 'Or use the risk-neutral chance', md: 'p = (1.02 − 0.90) ÷ (1.20 − 0.90) = **0.4**. Value: 0.4 × 90 ÷ 1.02 = **₹ 35.29**, the same. The chance p is no forecast. It is the chance at which the share itself would earn just 2%.' },
      { title: 'Two prices and a yearly rate', md: 'A question may give the two later prices, ₹ 600 and ₹ 450, and a rate of 8% a year. Then the factors are 600 ÷ 500 = 1.20 and 450 ÷ 500 = 0.90. The growth for three months is e^(0.08 × 0.25) = 1.0202, or 1 + 0.08 × 0.25 = 1.02 with simple interest. If chances for the two prices are given as well, they serve only for an average forecast, not for the value of the option.' },
      { title: 'Calls that cover a holding', md: 'To make 600 shares safe over this move, write 600 ÷ 0.6 = **1,000 calls**. After a rise: 600 × 600 − 1,000 × 90 = ₹ 2,70,000. After a fall: 600 × 450 = ₹ 2,70,000. The same in both cases.' },
      { title: 'Two periods: prices forward, values back', md: 'After six months: 500 × 1.2² = ₹ 720, 500 × 1.2 × 0.9 = ₹ 540, 500 × 0.9² = ₹ 405. The call at ₹ 510 pays 210, 30 and 0. After a rise it is worth (0.4 × 210 + 0.6 × 30) ÷ 1.02 = ₹ 100, after a fall 0.4 × 30 ÷ 1.02 = ₹ 11.76. Today: (0.4 × 100 + 0.6 × 11.76) ÷ 1.02 = **₹ 46.14**. After the first move the delta changes, so the copy has to be adjusted.' },
      { title: 'An American put: ask “use or keep?” at each point', md: 'Put at ₹ 550, see the drawing. After a fall keeping it is worth (0.4 × 10 + 0.6 × 145) ÷ 1.02 = ₹ 89.22, but using it brings 550 − 450 = **₹ 100**. So it is used. Today: (0.4 × 5.88 + 0.6 × 100) ÷ 1.02 = **₹ 61.13**, more than the ₹ 50 from use at once. The European put is worth only ₹ 54.79.' },
    ],
  },
  {
    type: 'diagram',
    svg: drawing,
    alt: 'A tree of two periods of three months. The share starts at 500 with an American put worth 61.13. After a rise it is 600, put 5.88; after a fall 450, where the put is used for 100. After six months the prices are 720, 540 and 405, and the put pays 0, 10 and 145. The risk-neutral chances are 0.4 for a rise and 0.6 for a fall.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why may a put be used early, but not a call?**',
      'Whoever uses an option early gives up the rest of its time value. With a **call** you also pay the exercise price sooner than needed. Both speak against it, so an American call on a share **without dividend** is worth as much as a European one. A large dividend can change this, just before the share goes ex dividend.',
      '',
      'With a **put** you receive the exercise price sooner and earn interest on it. If the share has fallen far, little time value is left, and the interest wins.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**How far can the results be trusted?**',
      'Parity needs only the prices of today. It is one of the firmest rules in finance, but it holds for **European** options and within a band: dealing costs, margin, and the charge for borrowing a share that is sold short all make small gaps useless.',
      '',
      'The tree needs the factors up and down, and nobody knows them for sure. If they are wrong, the copy does not fit and the “sure” gain is not sure. Many short steps are better than two long ones. A common choice links the factors with the volatility σ: up = e^(σ√Δt), down = 1 ÷ up. With more and more steps the tree comes close to the Black-Scholes model.',
      '',
      '**Other names:** replicating portfolio (the copy), binomial or Cox-Ross-Rubinstein model (the tree), synthetic share (call bought, put written, money lent), conversion and reversal (the two trades of parity).',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Basket 1 and basket 2', 'Call + deposit that grows to X. Share + put. Both end at the higher of share price and X.', 'X 500, share 430: both 500. Share 580: both 580.', 'Adding the exercise price and the share price.'),
  card('c1', 'Synthetic share', 'Call bought + put written + present value of X lent.', 'Rises and falls like the share.', 'Forgetting the money that is lent.'),
  card('c1', 'Share + put − call', 'A sure sum X on the last day: a deposit in disguise.', 'Costs 500 + 22 − 41.60 = 480.40, brings 500.', 'Thinking that the result depends on the share.'),
  card('c2', 'Put-call parity', 'Call + present value of X = put + share.', '41.60 + 480.40 = 22 + 500.', 'Using it as an equation for American options.'),
  card('c2', 'Present value of X, yearly', 'X ÷ (1 + r)^t.', '560 ÷ 1.07 = 523.36.', 'Dividing by 1 + r for half a year.'),
  card('c2', 'Present value of X, continuous', 'X × e^(−r × t), t in years.', '500 × e^−0.04 = 480.40.', 'Using r for the whole year when t is six months.'),
  card('c2', 'Present value of X, simple interest', 'X ÷ (1 + r × t), for a part of a year.', '500 ÷ (1 + 0.08 × 0.5) = 480.77.', 'Changing the way of compounding within one answer.'),
  card('c2', 'Parity with a dividend', 'Share − present value of the dividend takes the place of the share.', 'A dividend lowers the call and raises the put.', 'Discounting the dividend up to the last day of the options.'),
  card('c2', 'Call and put cost the same', 'The share then costs the present value of X, not X itself.', 'Share 480.40, X 500.', 'Expecting this at the money.'),
  card('c3', 'Call basket too dear', 'Write the call, borrow, buy share and put. Also called conversion.', 'Gain 4.58 at any price.', 'Buying the option that looks cheap and stopping there.'),
  card('c3', 'Put basket too dear', 'Write the put, sell the share short, buy the call, lend. Also called reversal.', 'All signs of the conversion are turned.', 'Borrowing instead of lending. The short sale brings money in.'),
  card('c3', 'Gain today or on the last day', 'Gap today × growth = gain on the last day.', '4.40 × 1.0408 = 4.58.', 'Mixing the two in one answer.'),
  card('c3', 'Why small gaps stay', 'Dealing costs, margin, and the charge for borrowing the share.', 'A gap of 3 with costs of 4 is no gain.', 'Calling every gap a sure gain.'),
  card('c4', 'Delta on a tree', '(Value after a rise − value after a fall) ÷ (price after a rise − price after a fall).', '90 ÷ 150 = 0.6.', 'Dividing by the price of today.'),
  card('c4', 'Copy of a call', 'Delta shares bought, with a loan of delta × lower price ÷ growth, if the call then lapses.', '0.6 × 450 ÷ 1.02 = 264.71.', 'Not discounting the loan.'),
  card('c4', 'Copy of a put', 'Shares sold short and money lent. Delta is below nil.', 'Put delta = call delta − 1, for a share without dividend.', 'Buying shares to copy a put.'),
  card('c5', 'Risk-neutral chance', '(Growth without risk − down) ÷ (up − down).', '(1.02 − 0.9) ÷ 0.3 = 0.4.', 'Putting the rate 0.02 in place of 1.02.'),
  card('c5', 'Forecasts and the tree', 'Real chances are not needed. They are already in the share price.', 'At 80% the call still costs 35.29.', 'Weighing with the real chance and discounting at the risk-free rate.'),
  card('c5', 'Down < growth < up', 'Otherwise the share or the deposit wins in both cases.', '1.03 and 1.10 with 1.02: sure gain with a loan.', 'Accepting a chance below nil or above one.'),
  card('c6', 'Ends after two periods', 'Up², up × down, down² times the price. The middle one has two ways.', '720, 540, 405.', 'Adding percentages.'),
  card('c6', 'European option in one go', '[p² × first + 2p(1 − p) × middle + (1 − p)² × last] ÷ growth².', '(0.16 × 210 + 0.48 × 30) ÷ 1.0404 = 46.14.', 'Counting the middle end once.'),
  card('c6', 'Rebalancing', 'After each move work out delta again and buy or sell shares.', 'Delta of the call at 510: after a rise (210 − 30) ÷ 180 = 1.', 'Keeping the first copy to the end.'),
  card('c7', 'American option on a tree', 'At each point take the higher of use now and keep.', 'Use 100, keep 89.22: use.', 'Testing on the last day only.'),
  card('c7', 'American call without dividend', 'Never use it early. It is worth as much as a European call.', 'Sell it instead: the price holds time value.', 'Saying the same of puts.'),
];

const wq: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'You hold a share and a European put with X = ₹ 640, and you have written a European call with X = ₹ 640. Both options end today. The share closes at ₹ 715. What do you have?',
    hints: ['Who uses an option at this price?'],
    working: 'The put lapses. The holder of the call takes the share and pays 640.',
    explanation: '₹ 640. At a price below ₹ 640 you would use the put and have ₹ 640 as well. That is why the three together are a deposit in disguise.',
    choices: [
      ['₹ 715, the price of the share', 'Forgot the written call.', 'Its holder takes the share for ₹ 640.', 'key'],
      '₹ 640, the exercise price',
      ['₹ 565, the exercise price less ₹ 75', 'Took the loss on the call twice.', 'The share brings ₹ 715 and the call costs ₹ 75.'],
      ['₹ 790, the share and the gain on the call', 'Took the side of the buyer of the call.', 'You wrote the call. It costs you ₹ 75.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Share ₹ 250, European call ₹ 18, European put ₹ 21, present value of the exercise price ₹ 244. No dividend. A dealer wants a gain without risk. What has to be done with the two options?',
    hints: ['Add up both baskets.'],
    working: 'Call basket 18 + 244 = 262. Put basket 21 + 250 = 271. The put basket is ₹ 9 too dear.',
    explanation: 'Buy the call and write the put. In addition the share is sold short and ₹ 244 is lent. ₹ 9 is left over today.',
    choices: [
      ['Write the call and buy the put', 'Sold the cheap basket.', 'The call basket costs ₹ 262 and is the cheaper one.', 'key'],
      ['Buy both options', 'Bought a straddle.', 'This is a bet on a large move. It costs ₹ 39 and is not without risk.'],
      'Buy the call and write the put',
      ['Write both options', 'Sold a straddle.', 'The loss after a large move has no limit.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A share can go to ₹ 220 or ₹ 180. A dealer has written 1,000 European puts at ₹ 210 on it that end with this move. How does the dealer cover them exactly?',
    hints: ['What does one put pay in each case? Which position gains as the share falls?'],
    working: 'Pay-offs 0 and 30. (0 − 30) ÷ (220 − 180) = −0.75.',
    explanation: 'Sell 750 shares short and lend money. After a fall the puts cost ₹ 30 each, and each share sold short gains with the fall.',
    choices: [
      ['Buy 750 shares with a loan', 'Took the copy of a call.', 'After a fall both the puts and the shares would lose.', 'key'],
      ['Sell 1,000 shares short and lend money', 'Covered each put with a whole share.', 'The difference of the pay-offs is ₹ 30, that of the prices ₹ 40.'],
      ['Sell 250 shares short and lend money', 'Took the number for a call.', 'For the call at ₹ 210 it is 10 ÷ 40 = 0.25, and bought.'],
      'Sell 750 shares short and lend money',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A student values a call that pays ₹ 60 or nothing in one year. The real chance of ₹ 60 is 70%. Investors want 15% on the share. The rate without risk is 5%, and the risk-neutral chance is 45%. The student writes 0.7 × 60 ÷ 1.15 = ₹ 36.52. What is right?',
    hints: ['Is a call as risky as the share?'],
    working: '0.45 × 60 ÷ 1.05 = 25.71.',
    explanation: '₹ 25.71. The real chance would need the return that investors want on the call. A call is riskier than its share, so 15% is too low.',
    choices: [
      ['The student is right: real chance and risky rate belong together', 'Used the rate of the share for the call.', 'The two do belong together, but the rate has to fit the risk of the call. It is far higher than 15%.', 'key'],
      'The call is worth 0.45 × 60 ÷ 1.05 = ₹ 25.71',
      ['The call is worth 0.7 × 60 ÷ 1.05 = ₹ 40.00', 'Joined a real chance with the rate without risk.', 'Only the risk-neutral chance goes with 5%.'],
      ['The call is worth 0.45 × 60 ÷ 1.15 = ₹ 23.48', 'Joined the risk-neutral chance with a risky rate.', 'The risk would be counted twice.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Two periods, up factor 1.10, down factor 0.95, growth without risk 1.01 a period, share ₹ 1,000. A dealer has written a European call at ₹ 1,040 and holds its exact copy. The share rises to ₹ 1,100. How many shares for each call must the dealer hold for the second period?',
    hints: ['Look only at the two ends that can still be reached.'],
    working: 'Ends 1,210 and 1,045. Pay-offs 170 and 5. 165 ÷ 165 = 1.',
    explanation: 'One whole share. At both ends that are still possible the call will be used, so it moves rupee by rupee with the share.',
    choices: [
      ['Still the number of the first period', 'Kept the first copy.', 'It fits one period only.', 'key'],
      ['0.40 shares, the risk-neutral chance of a rise', 'Took the chance for the delta.', 'The delta compares pay-offs with prices.'],
      'One share, as the call will be used in both cases',
      ['No shares, as the call is already in the money', 'Took a sure use for no risk.', 'The dealer has to hand over the share. So it must be held.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'On a tree an American put is worth ₹ 38 if used now and ₹ 35.40 if kept. The tree is meant for a European put with the same terms. Which value goes into this point of the tree?',
    hints: ['Who may use a European put before the last day?'],
    working: 'European: no choice before the last day, so 35.40.',
    explanation: '₹ 35.40 for the European put. For the American put it would be ₹ 38. This is where the two values part.',
    choices: [
      ['₹ 38.00, the higher of the two', 'Gave the European put the right of the American one.', 'It cannot be used before the last day.', 'key'],
      ['₹ 36.70, the average of the two', 'Averaged two different contracts.', 'Each put has one value at this point.'],
      ['₹ 2.60, the gain from early use', 'Gave the difference.', 'This is what the American put is worth more at this point.'],
      '₹ 35.40, the value of keeping it',
    ],
  },
];
const handwritten = handWritten(T, wq).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a price without a forecast'),
  cardsLevel(T, 2, 'Cards: baskets, copies, trees'),
  questionLevel(T, 3, 'recognition', 'Baskets and names', 10, 0.8, { templateIds: ['R06.match-terms-of-pricing', 'R06.what-does-the-mixture-copy', 'R06.true-of-parity-and-trees', 'R06.worth-of-a-basket-at-expiry'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Parity, step by step', 8, 0.7, { templateIds: ['R06.other-option-by-yearly-parity', 'R06.other-option-by-continuous-parity', 'R06.parity-with-a-dividend', 'R06.trade-that-uses-a-broken-parity'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'One period: copy and chance', 10, 0.7, { templateIds: ['R06.shares-that-copy-an-option', 'R06.loan-in-the-copy-of-a-call', 'R06.option-over-one-period', 'R06.risk-neutral-chance-of-a-rise', 'R06.option-from-two-prices-and-a-yearly-rate', 'R06.calls-that-cover-a-holding-for-one-move'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Two periods and early use', 10, 0.7, { templateIds: ['R06.share-price-after-two-periods', 'R06.risk-neutral-chance-of-use', 'R06.use-the-put-now-or-keep-it', 'R06.tf-on-early-use-and-parity', 'R06.three-statements-on-trees'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 8, 'complex', 'Whole trees and sure gains', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Put-call parity', definition: 'The link between European call and put with one exercise price and one last day: call + present value of X = put + share.' },
  { term: 'Arbitrage', definition: 'Buying and selling at the same moment for a gain without risk and without own money.' },
  { term: 'Synthetic position', definition: 'A mixture that brings the same as another position, such as call, written put and deposit in place of a share.' },
  { term: 'Conversion', definition: 'Share and put bought, call written, paid for with a loan. Used if the call is too dear.' },
  { term: 'Reversal', definition: 'Share sold short, put written, call bought, money lent. Used if the put is too dear.' },
  { term: 'Short sale', definition: 'Sale of a share that has been borrowed. It is bought later and given back.' },
  { term: 'Continuous compounding', definition: 'Interest added at every moment. ₹ 1 grows to e^(r × t) in t years.' },
  { term: 'Binomial model', definition: 'A tree on which the share has two possible moves in each period. Also called the Cox-Ross-Rubinstein model.' },
  { term: 'Replicating portfolio', definition: 'Shares and a loan or deposit that pay as much as the option in every case.' },
  { term: 'Delta', definition: 'Change in the value of an option for a change of one rupee in the share. On a tree: number of shares in the copy.' },
  { term: 'Risk-neutral chance', definition: 'The chance of a rise with which the share would earn just the risk-free rate: (growth − down) ÷ (up − down).' },
  { term: 'Up and down factor', definition: 'The numbers by which the share price is multiplied after a rise and after a fall.' },
  { term: 'Rebalancing', definition: 'Adjusting the number of shares and the loan of a copy after each move.' },
  { term: 'Early exercise', definition: 'Use of an American option before its last day.' },
  { term: 'Node', definition: 'A point of a tree, with the share price and the value of the option.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Put-call parity and the binomial tree',
    summary: 'Two baskets of equal worth and put-call parity with yearly, continuous and simple interest and with a dividend; the trades that use a broken parity, with their cash flows today and on the last day; the value of calls and puts from a copy of shares and a loan and from risk-neutral chances, over one and two periods; and early use of an American put.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
