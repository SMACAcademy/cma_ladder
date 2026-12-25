/**
 * R07 Black-Scholes model and the Greeks: the topic pack. Assumptions, d1 and d2, the table of areas, the value of calls
 * and puts, dividends, the delta hedge, the other Greeks, implied volatility and the limits of the model.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { valueCurve } from './R07.drawing';

const T = 'R07';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What the model assumes', oneLiner: 'Steady volatility and rate, no jumps, no costs, no dividend, use on the last day only.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'd1 and d2', oneLiner: 'd1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t), and d2 = d1 − σ × √t.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Reading the table of areas', oneLiner: 'N(d) is the whole area to the left of d. Check first where the printed area begins.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Value of a call and of a put', oneLiner: 'Call = S × N(d1) − X × e^(−rt) × N(d2). The put uses the other sides, or parity.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Dividends in the model', oneLiner: 'Take the present value of known dividends, or the factor of a yield, off the share price first.', links: ['c4', 'c2'] },
  { id: 'c6', title: 'Delta hedge and gamma', oneLiner: 'Hold delta shares for each written call, and adjust: gamma says how fast delta changes.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'The Greeks together', oneLiner: 'Delta, gamma, theta, vega and rho: one “what if” each, for a small change.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Implied volatility and limits', oneLiner: 'The volatility that makes the model agree with the market, and what the model leaves out.', links: ['c1', 'c7'] },
];

/** The market of the lesson. */
export const MARKET = { spot: 500, strike: 480, years: 0.5, ratePct: 8, volatilityPct: 30 };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'In the example the call at ₹ 480 is worth ₹ 62.91, and the present value of ₹ 480 is ₹ 461.18. What is the European put with the same terms worth, if the share costs ₹ 500?',
    hints: ['Put = call + present value of X − share.'],
    working: '62.91 + 461.18 − 500 = 24.09.',
    explanation: '₹ 24.09. The direct way gives the same: 461.18 × 0.3917 − 500 × 0.3131 = 24.09.',
    choices: [
      ['₹ 101.73', 'Exchanged share and exercise price.', 'The share is taken off, the present value of X is added.', 'key'],
      '₹ 24.09',
      ['₹ 42.91', 'Did not discount the exercise price.', '₹ 480 is paid only in six months.'],
      ['₹ 62.91', 'Set call and put equal.', 'They are equal only if the share costs as much as the present value of X.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'You have written 1,000 calls with a delta of 0.69 and hold 690 shares. The share rises, and the delta goes to 0.72. What do you have to do to be covered again?',
    hints: ['How many shares are needed now?'],
    working: '0.72 × 1,000 = 720. 720 − 690 = 30.',
    explanation: 'Buy 30 more shares. The writer buys after a rise and sells after a fall.',
    choices: [
      ['Sell 30 shares, as they have gained', 'Went the wrong way.', 'The calls now lose faster when the share rises. More shares are needed.', 'key'],
      ['Buy 720 shares', 'Bought the whole new number.', '690 are there already.'],
      ['Do nothing, as the cover was exact', 'Took delta for fixed.', 'It was exact at the old share price only.'],
      'Buy 30 more shares',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A tree with endless steps**',
      'Take a tree and make its steps shorter and shorter: a day, an hour, a second. The share then moves without a break, and the value of a European option settles at one figure. Fischer Black, Myron Scholes and Robert Merton found a formula for it in 1973.',
      '',
      '**Five inputs:** share price S, exercise price X, time t in years, risk-free rate r (compounded continuously) and volatility σ. The expected return of the share is **not** among them.',
      '',
      '**The model assumes** that',
      '- the option is European and the share pays no dividend,',
      '- volatility and rate stay the same up to the last day,',
      '- the price moves without jumps, and its logarithm follows a normal curve (the price is “lognormal”),',
      '- trading is free and always possible, short sales too, and money can be lent and borrowed at r.',
      '',
      '**The formula**',
      '- Call = S × N(d1) − X × e^(−rt) × N(d2)',
      '- Put = X × e^(−rt) × N(−d2) − S × N(−d1)',
      '- d1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t)',
      '- d2 = d1 − σ × √t',
      '',
      'N(d) is the area under the normal curve to the left of d. Read the call as a **copy**: N(d1) shares, paid for in part with a loan. N(d2) is the risk-neutral probability that the call will be used.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From five inputs to a value',
    steps: [
      { title: 'Write down the inputs', md: 'S = 500, X = 480, t = 0.5, r = 0.08, σ = 0.30. Given: ln(500 ÷ 480) = 0.0408, √0.5 = 0.7071, e^(−0.04) = 0.9608. No dividend.' },
      { title: 'd1', md: 'Above the line: 0.0408 + (0.08 + 0.30² ÷ 2) × 0.5 = 0.0408 + 0.0625 = 0.1033. Below: 0.30 × 0.7071 = 0.2121. d1 = 0.1033 ÷ 0.2121 = **0.4870**.' },
      { title: 'd2', md: '0.4870 − 0.2121 = **0.2749**.' },
      { title: 'Areas, between the rows of the table', md: 'N(0.48) = 0.6844 and N(0.49) = 0.6879. So N(0.4870) = 0.6844 + 0.70 × 0.0035 = **0.6869**. N(0.27) = 0.6064 and N(0.28) = 0.6103. So N(0.2749) = 0.6064 + 0.49 × 0.0039 = **0.6083**.' },
      { title: 'Value', md: 'Present value of X: 480 × 0.9608 = 461.18. Call = 500 × 0.6869 − 461.18 × 0.6083 = 343.45 − 280.54 = **₹ 62.91**. With d1 and d2 rounded to 0.49 and 0.27 it would be ₹ 64.29. So follow the rounding that the question asks for, and say which one you used.' },
      { title: 'Two traps of the table', md: '**Negative d:** N(−d) = 1 − N(d). **Areas from the middle:** some tables begin at the middle of the curve. For 0.49 they print 0.1879. Then N(d) = 0.5 + area, and N(−d) = 0.5 − area.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why does a dividend change the value?**',
      'The holder of an option does not get it, but the share price falls by about this sum. So the formula uses the share price **without** the dividends that come before the last day.',
      '- **Known sum:** ₹ 10 in three months at 8%: 10 × 0.9802 = ₹ 9.80. Use S = 490.20 in the logarithm **and** in the last line. The call falls from ₹ 62.91 to ₹ 56.35.',
      '- **Yield q** (index, or a share with steady dividends): use S × e^(−qt) in the last line and r − q in d1. This is Merton’s form of the model.',
      '',
      'Dividends make calls cheaper and puts dearer.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: valueCurve(MARKET, 380, 600),
    alt: 'The value of the call at 480 today, a thick curve that lies above the dashed pay-off of the last day. The pay-off is nil up to 480 and then rises one for one. At a share price of 500 the value is 62.90, and a thin straight line that touches the curve there shows its slope, the delta.',
  },
  {
    type: 'table',
    table: {
      caption: 'The Greeks of the example, for one bought option',
      head: ['Greek', 'Answers: what if …', 'Call', 'Put', 'Sign if bought'],
      rows: [
        ['Delta', 'the share rises by ₹ 1?', '+0.69', '−0.31', 'call +, put −'],
        ['Gamma', 'delta, for ₹ 1 more in the share?', '+0.0033', '+0.0033', '+ for both'],
        ['Theta', 'one day passes?', '−₹ 0.16', '−₹ 0.06', 'mostly − for both'],
        ['Vega', 'volatility is one point higher?', '+₹ 1.25', '+₹ 1.25', '+ for both'],
        ['Rho', 'the rate is one point higher?', '+₹ 1.40', '−₹ 0.90', 'call +, put −'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: a bank covers 1,000 written calls',
    md: [
      'A bank writes 1,000 of these calls at ₹ 62.90. The delta is 0.687, so it buys **687 shares** at ₹ 500. This is a **delta hedge**: for a small move, gain and loss cancel out.',
      '',
      '**Next day the share is at ₹ 510**, and the call costs ₹ 69.94. Shares: 687 × 10 = +₹ 6,870. Calls: 1,000 × 7.04 = −₹ 7,040. Together **−₹ 170**.',
      '',
      '**Had it fallen to ₹ 490**, the call would cost ₹ 56.21. Shares: −₹ 6,870. Calls: +₹ 6,690. Together **−₹ 180**.',
      '',
      'The writer loses a little **both ways**, and much after a jump. This is gamma at work. What makes up for it is theta: on calm days the written calls lose value, which is the bank’s gain.',
      '',
      '**Adjusting:** at ₹ 510 the delta is 0.719. The bank needs 719 shares and buys 32 more. The writer always buys after a rise and sells after a fall.',
      '',
      '**The other way round:** to cover 687 shares held, write 687 ÷ 0.687 = 1,000 calls, or buy 687 ÷ 0.313 = 2,195 puts.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why turn the model round?**',
      'Four inputs can be read off a screen. The fifth, volatility, is a guess about the future. So dealers often go backwards: which σ gives the price quoted in the market? This is the **implied volatility**. σ cannot be isolated in the formula, so one tries values. With 30% the model gives ₹ 62.90, with 35% ₹ 69.23. A quote of ₹ 66 lies 0.49 of the way, so about **32.4%**.',
      '',
      'It tells how large the swings are that the market expects. It says **nothing about their direction**. **Historical volatility** is measured from past prices instead.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Where does the model fail?**',
      '- Real prices **jump**, and large moves are more common than the normal curve says.',
      '- Volatility changes. Options on one share show different implied volatilities at different exercise prices, a **smile** or **skew**. In the model there is only one.',
      '- The formula is for European options. An **American put** is worth more. An American call on a share without dividend is worth the same.',
      '- Trading costs money, so the cover cannot be adjusted at every moment.',
      '',
      'A gap between model and market is therefore first a question about your inputs, not a sure gain.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Five inputs', 'Share price, exercise price, time, risk-free rate, volatility. Not the expected return.', '500, 480, 0.5, 8%, 30%.', 'Asking for the chance of a rise.'),
  card('c1', 'Main assumptions', 'European option, no dividend, steady σ and r, no jumps, free trading at any time.', 'A takeover bid overnight breaks “no jumps”.', 'Thinking that the share price itself follows a normal curve. Its logarithm does.'),
  card('c2', 'd1', '[ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t).', '0.1033 ÷ 0.2121 = 0.4870.', 'Writing 30 for σ in place of 0.30.'),
  card('c2', 'd2', 'd1 − σ × √t.', '0.4870 − 0.2121 = 0.2749.', 'Taking off σ × t.'),
  card('c2', 'Time in the formula', 't in years. σ goes with √t, the rate and the variance with t.', 'Three months: t = 0.25, √t = 0.5.', 'Using 3 for three months.'),
  card('c3', 'Area for a negative d', 'N(−d) = 1 − N(d).', 'N(−0.27) = 1 − 0.6064 = 0.3936.', 'Reading the row of 0.27 and stopping there.'),
  card('c3', 'Table with areas from the middle', 'N(d) = 0.5 + area for d above nil, 0.5 − area for d below nil.', '0.49: 0.5 + 0.1879 = 0.6879.', 'Using 0.1879 as N(d).'),
  card('c3', 'Between two rows', 'Lower row + part of the step × difference of the two areas.', '0.6844 + 0.70 × 0.0035 = 0.6869.', 'Adding the part of the step in d itself.'),
  card('c3', 'N(d1) and N(d2)', 'N(d1): delta of a call. N(d2): risk-neutral probability that the call is used.', '0.6869 and 0.6083.', 'Taking N(d2) for a forecast.'),
  card('c4', 'Call', 'S × N(d1) − X × e^(−rt) × N(d2).', '343.45 − 280.54 = 62.91.', 'Leaving X undiscounted.'),
  card('c4', 'Put', 'X × e^(−rt) × N(−d2) − S × N(−d1), or call + present value of X − S.', '62.91 + 461.18 − 500 = 24.09.', 'Working out a new d1 for the put.'),
  card('c5', 'Known dividend', 'S − present value of the dividends before the last day, everywhere in the formula.', '500 − 9.80 = 490.20.', 'Changing the logarithm only.'),
  card('c5', 'Dividend yield q', 'S × e^(−qt) in the last line, r − q in d1.', 'At 2% the call falls to ₹ 59.53.', 'Adding q to the rate.'),
  card('c6', 'Delta hedge', 'Written calls: hold delta shares each. Written puts: sell |delta| shares short each.', '1,000 calls × 0.687 = 687 shares.', 'Taking it for full protection. It fits small moves only.'),
  card('c6', 'Options that cover a holding', 'Shares ÷ delta: write so many calls, or buy so many puts.', '687 ÷ 0.313 = 2,195 puts.', 'Multiplying by delta.'),
  card('c6', 'Gamma', 'Change in delta for ₹ 1 of the share. Above nil for bought calls and puts. Highest at the money near the last day.', '0.687 + 10 × 0.0033 = 0.720, close to 0.719.', 'Thinking that a cover with shares removes gamma.'),
  card('c6', 'Value after a move', 'Old value + delta × move + ½ × gamma × move².', '62.90 + 6.87 + 0.17 = 69.94.', 'Leaving out the one half.'),
  card('c7', 'Theta', 'Effect of time. Mostly below nil for the holder, above nil for the writer.', '−60.02 a year ÷ 365 = −0.16 a day.', 'Taking it as steady up to the last day.'),
  card('c7', 'Vega', 'Effect of one point of volatility. The same for call and put with the same terms.', '1.25 for each point.', 'Giving the put a minus sign.'),
  card('c7', 'Rho', 'Effect of one point of the rate: call up, put down.', '+1.40 and −0.90.', 'Expecting a large effect for short options.'),
  card('c8', 'Implied volatility', 'The σ at which the model gives the quoted price. Found by trial.', '₹ 66 lies between 30% and 35%: about 32.4%.', 'Reading it as the probability of a rise.'),
  card('c8', 'Smile and skew', 'Implied volatility differs between exercise prices, against the model.', '24% at 400, 31% at 460.', 'Taking each difference for a sure gain.'),
];

const wq: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Two analysts value the same call with the Black-Scholes model. One expects the share to rise by 20% a year, the other by 5%. All they can read off the screen is the same, and both use a volatility of 28%. What do they get?',
    hints: ['Look at the list of inputs.'],
    working: 'Inputs: S, X, t, r, σ. The expected return is not among them.',
    explanation: 'The same value. What people expect is already in the share price, and the copy of the call costs the same for both.',
    choices: [
      ['The first gets a higher value', 'Put the expected return into the model.', 'It has no place in the formula.', 'key'],
      ['The second gets a higher value', 'Put the expected return into the model, with the wrong sign.', 'It has no place in the formula.'],
      'Both get the same value',
      ['Neither gets a value, as the chance of a rise is missing', 'Looked for a real chance.', 'N(d2) follows from the five inputs.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A table prints the area between the middle of the curve and z: 0.0793 for 0.20 and 0.1179 for 0.30. For a put, d1 is −0.20 and d2 is −0.30. Which areas go into the formula for the put?',
    hints: ['The put needs N(−d1) and N(−d2). What are −d1 and −d2 here?'],
    working: '−d1 = 0.20: 0.5 + 0.0793 = 0.5793. −d2 = 0.30: 0.5 + 0.1179 = 0.6179.',
    explanation: 'N(−d2) = 0.6179 for the exercise price and N(−d1) = 0.5793 for the share. Two minus signs make a plus.',
    choices: [
      ['0.3821 for the exercise price and 0.4207 for the share', 'Turned the sign once only.', 'These are N(d2) and N(d1), the areas for the call.', 'key'],
      '0.6179 for the exercise price and 0.5793 for the share',
      ['0.1179 for the exercise price and 0.0793 for the share', 'Used the printed areas as they are.', 'The left half of the curve is missing.'],
      ['0.5793 for the exercise price and 0.6179 for the share', 'Exchanged the two areas.', 'd2 goes with the exercise price.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A European call ends in four months. The share will pay ₹ 8 in two months and ₹ 9 in five months. What do you change in the Black-Scholes formula?',
    hints: ['Who gets the second dividend, if the call is used?'],
    working: 'Only the dividend in two months comes before the last day.',
    explanation: 'The present value of ₹ 8 is taken off the share price. The ₹ 9 come after the last day, so whoever uses the call will receive them.',
    choices: [
      ['The present value of both dividends is taken off the share price', 'Counted a dividend after the last day.', 'It goes to those who hold the share then, and the call can be used before.', 'key'],
      ['₹ 8 are added to the exercise price', 'Changed the wrong input.', 'The exercise price stays as agreed.'],
      ['Nothing, since the holder of a call has no right to dividends', 'Drew the wrong conclusion.', 'Just because the holder does not get them, the share is worth less for this purpose.'],
      'The present value of the ₹ 8 is taken off the share price',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A dealer has bought 2,000 puts with a delta of −0.45 and has covered them with shares. The share jumps up by 9%. What has happened, leaving time aside?',
    conventions: ['The cover was set before the jump and has not been changed.'],
    hints: ['Which shares cover bought puts? And what is the sign of gamma?'],
    working: 'Cover: 900 shares bought. Rise: shares gain in full, puts lose less and less.',
    explanation: 'A gain. The 900 shares gain on the whole move, while the puts lose ever more slowly. Bought options have a gamma above nil.',
    choices: [
      ['A loss, since puts lose when the share rises', 'Left out the shares.', 'The dealer holds 900 shares, and they gain more than the puts lose.', 'key'],
      ['Neither gain nor loss, since the delta was nil', 'Took delta for the whole story.', 'This holds for small moves only.'],
      'A gain, since the shares gain more than the puts lose',
      ['A loss, since the dealer had sold 900 shares short', 'Took the cover for written puts.', 'Bought puts gain from a fall. To cover them, shares are bought.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A client holds a call. In a month the share is at the same price, the rate has not changed, and the call is worth more than before. Which Greek explains this?',
    hints: ['Time alone would have lowered the value.'],
    working: 'Theta: below nil. Share and rate: no change. Only volatility is left.',
    explanation: 'Vega. The market expects larger swings, and this has more than made up for the time that has passed.',
    choices: [
      'Vega, since larger swings are expected',
      ['Theta, since a month has passed', 'Turned the sign of theta round.', 'Time takes value away from the holder.', 'key'],
      ['Gamma, since delta has changed', 'Named gamma without a move.', 'Without a move of the share gamma does nothing.'],
      ['Rho, since the exercise price is now nearer', 'Mixed up rate and time.', 'The rate has not changed. That the payment is nearer is a part of theta.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'With a volatility of 26% a model gives ₹ 18.40 for a European put, with 30% it gives ₹ 21.60. The put is quoted at ₹ 24. A student says: “The straight line gives 33%. So the put will be used with 33%, and it is too dear.” What is right?',
    hints: ['What does 33% measure?'],
    working: '26 + (24 − 18.40) ÷ (21.60 − 18.40) × 4 = 26 + 7 = 33.',
    explanation: '33% is about right as implied volatility, though beyond the two values the line is a little less exact. It measures the swings that the market expects. Whether the put is dear depends on the swings that will come.',
    choices: [
      ['All is right, since a model cannot be further from the market than this', 'Took the implied volatility for a chance.', 'It is a standard deviation of returns, and no probability of use.', 'key'],
      ['The figure is wrong: it must lie between 26% and 30%', 'Thought that the two values set limits.', 'The quote is above both values, so the volatility is above 30%.'],
      ['The put is too cheap, since 33% is more than 30%', 'Took one input for the truth.', '30% was only a value to try.'],
      '33% is the implied volatility; it is no probability and does not show that the put is too dear',
    ],
  },
];
const handwritten = handWritten(T, wq).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: from five inputs to a value'),
  cardsLevel(T, 2, 'Cards: formula, areas, Greeks'),
  questionLevel(T, 3, 'recognition', 'Names, inputs, signs', 10, 0.8, { templateIds: ['R07.which-greek-is-at-work', 'R07.match-terms-of-the-model', 'R07.true-of-the-model', 'R07.shares-that-cover-options'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'd1, d2 and the table', 8, 0.7, { templateIds: ['R07.d1-of-an-option', 'R07.d2-from-d1', 'R07.area-for-a-negative-d', 'R07.area-between-two-rows', 'R07.risk-neutral-chance-of-use'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Values and dividends', 10, 0.7, { templateIds: ['R07.put-from-given-areas', 'R07.option-with-a-dividend-yield', 'R07.d1-with-a-dividend-yield', 'R07.share-price-without-its-dividends', 'R07.implied-volatility-between-two-values'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Cover and Greeks', 10, 0.7, { templateIds: ['R07.contracts-that-cover-a-holding', 'R07.new-value-with-delta-and-gamma', 'R07.small-move-on-a-mixed-position', 'R07.three-statements-on-the-greeks', 'R07.which-assumption-is-broken'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'The whole way', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 270 }),
];

const glossary = [
  { term: 'Black-Scholes model', definition: 'A formula for the value of European options from share price, exercise price, time, risk-free rate and volatility. Also called Black-Scholes-Merton.' },
  { term: 'Volatility', definition: 'Standard deviation of the yearly return of a share, with continuous compounding. Written σ (sigma).' },
  { term: 'Lognormal', definition: 'A quantity whose logarithm follows a normal curve. It can never fall below nil.' },
  { term: 'N(d)', definition: 'Area under the normal curve from the far left up to d. It lies between nil and one.' },
  { term: 'Interpolation', definition: 'Finding a value between two rows of a table along the straight line between them.' },
  { term: 'Dividend yield', definition: 'Dividends as a steady percentage of the price each year, written q in the model.' },
  { term: 'Delta', definition: 'Change in the value of an option for ₹ 1 more in the share. For a call without dividend it is N(d1), for a put N(d1) − 1.' },
  { term: 'Delta hedge', definition: 'Shares held or sold short so that small moves of the share do not change the worth of the whole position.' },
  { term: 'Delta neutral', definition: 'A position whose delta is nil.' },
  { term: 'Gamma', definition: 'Change in delta for ₹ 1 more in the share.' },
  { term: 'Theta', definition: 'Change in the value of an option as time passes. Also called time decay.' },
  { term: 'Vega', definition: 'Change in the value of an option for one point more volatility.' },
  { term: 'Rho', definition: 'Change in the value of an option for one point more in the risk-free rate.' },
  { term: 'Implied volatility', definition: 'The volatility at which the model gives the price quoted in the market.' },
  { term: 'Historical volatility', definition: 'Volatility measured from past prices.' },
  { term: 'Volatility smile', definition: 'The pattern of implied volatilities over exercise prices, higher at one or both ends. If one-sided: skew.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Black-Scholes model and the Greeks',
    summary: 'What the model assumes; d1 and d2; reading the table of normal areas, with negative figures, areas from the middle and steps between rows; the value of calls and puts, directly and by parity; dividends as a sum and as a yield; the delta hedge, gamma and adjusting the cover; theta, vega and rho; implied volatility; and the limits of the model.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
