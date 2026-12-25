/**
 * R04 Options: the topic pack. Rights and duties, in and out of the money, inner and time value, results at expiry,
 * what moves a premium, limits of the value, and first uses beside a holding.
 */
import { bought, breakEvens, europeanLimits, extremes, resultAt, share, timeValue, written, type Leg } from '@/engine/markets/optionPayoff';
import { roundTo } from '@/engine/math/round';
import { rs } from '@/generators/R/R04.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { fourPositions } from './R04.drawing';

const T = 'R04';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'One right, one duty', oneLiner: 'The buyer pays the premium and may choose. The writer takes it and must perform if asked.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'In, at and out of the money', oneLiner: 'Would immediate use bring a gain? The premium plays no part in this question.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Inner value and time value', oneLiner: 'Premium = inner value + time value. Early use throws the time value away.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Pay-off and result of four positions', oneLiner: 'Pay-off first, never below nil for the holder. Then the premium, once.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Break-even, largest gain, largest loss', oneLiner: 'Call: exercise price plus premium. Put: exercise price less premium.', links: ['c4', 'c8'] },
  { id: 'c6', title: 'What moves a premium', oneLiner: 'Share price, exercise price, time, volatility, interest rate and dividends.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Limits of the value', oneLiner: 'A European call is worth at least the share less the present value of the exercise price.', links: ['c3', 'c6'] },
  { id: 'c8', title: 'First uses beside a holding', oneLiner: 'A bought put sets a floor. A written call brings income and caps the gain.', links: ['c5', 'c1'] },
];

/** The share of the lesson: price today and both options at the same exercise price. */
export const LOOM = { spot: 500, strike: 500, call: 24, put: 16 };
const four: Record<'callBought' | 'callWritten' | 'putBought' | 'putWritten', Leg> = {
  callBought: bought('call', LOOM.strike, LOOM.call), callWritten: written('call', LOOM.strike, LOOM.call),
  putBought: bought('put', LOOM.strike, LOOM.put), putWritten: written('put', LOOM.strike, LOOM.put),
};
export const ENDS = [440, 484, 500, 524, 580] as const;
export const RESULTS = Object.fromEntries(Object.entries(four).map(([k, leg]) => [k, ENDS.map((s) => resultAt([leg], s))])) as Record<keyof typeof four, number[]>;
export const EVEN = { call: breakEvens([four.callBought]), put: breakEvens([four.putBought]) };
export const WORST = Object.fromEntries(Object.entries(four).map(([k, leg]) => [k, extremes([leg]).least])) as Record<keyof typeof four, number>;

/** A call below its limit. */
export const CHEAP = { spot: 500, strike: 460, factor: 0.98, quote: 44 };
export const LOWEST = roundTo(europeanLimits('call', CHEAP.spot, CHEAP.strike, CHEAP.factor).low, 2);
export const SURE = roundTo((CHEAP.spot - CHEAP.quote) / CHEAP.factor - CHEAP.strike, 2);

/** Shares bought at 500, with a put at 480 or a written call at 530. */
export const GUARD = { strike: 480, premium: 9 };
export const COVER = { strike: 530, premium: 11 };
export const GUARDED = [400, 480, 500, 530, 600].map((s) => resultAt([share(LOOM.spot), bought('put', GUARD.strike, GUARD.premium)], s));
export const COVERED = [400, 480, 500, 530, 600].map((s) => resultAt([share(LOOM.spot), written('call', COVER.strike, COVER.premium)], s));
const cells = (xs: readonly number[]) => xs.map((x) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : '0'));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'You paid ₹ 24 for the call of the example, with an exercise price of ₹ 500. On the last day the share costs ₹ 515. What do you do, and what is your result per share?',
    hints: ['Does use bring anything? The premium is gone in either case.'],
    working: '515 − 500 = 15. 15 − 24 = −9.',
    explanation: 'You use the call and lose ₹ 9. Without use, you would lose all of the ₹ 24.',
    choices: [
      ['I let it lapse and lose ₹ 24', 'Took the break-even price as the test for use.', 'Use the call as soon as the share is above ₹ 500. This brings ₹ 15 of the premium back.', 'key'],
      ['I use it and gain ₹ 15', 'Left out the premium.', '₹ 24 was paid for the right.'],
      'I use it and lose ₹ 9',
      ['I use it and lose ₹ 39', 'Took the pay-off for a cost.', 'The pay-off comes in. The premium went out.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A court case makes larger swings of the share likely, in both directions. The share price itself does not move. What happens to the call and to the put of the example?',
    hints: ['What does the holder lose after a very bad move, and what after a slightly bad one?'],
    working: 'A holder loses the premium at most and gains more from larger moves. This is true for both options.',
    explanation: 'Both become dearer. Larger swings help every holder, since the loss cannot go beyond the premium.',
    choices: [
      ['Both become cheaper, since the share has become riskier', 'Took more risk for less value.', 'This may hold for a share. An option cuts the bad side off.', 'key'],
      'Both become dearer, since the holder gains from large moves only',
      ['The call becomes dearer and the put cheaper', 'Took swings for a rise.', 'Large falls have become more likely too, and they help the put.'],
      ['Neither changes, since the inner value has not moved', 'Left out the time value.', 'The part of the premium for time depends on the swings that people expect.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Paying for the freedom to say no**',
      'You find a flat for ₹ 40 lakh but need two months to decide. The owner takes ₹ 50,000 and promises to sell to you at ₹ 40 lakh if you want it by then. If you walk away, the owner keeps the ₹ 50,000. You have bought an **option**.',
      '',
      '- A **call** is the right to **buy** at a fixed price. A **put** is the right to **sell** at a fixed price.',
      '- The fixed price is the **exercise price** or strike price. The sum paid for the right is the **premium**.',
      '- The **buyer** (holder) may choose. The **writer** (seller) has been paid and must perform if asked.',
      '- A **European** option can be used on its last day only, an **American** one on any day up to it. The names have nothing to do with the place of trade.',
      '',
      'An option bought on an exchange can also be sold on before it ends. The exchange lays down the contract size, the exercise prices and the last day. It asks writers for margin, since only they still owe something.',
      '',
      '**The risk, in plain words:** a buyer can lose **all** that was paid, and often does. A writer can lose **many times** the premium. The loss of someone who writes calls without holding the shares has no limit at all.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: `Share at ₹ ${LOOM.spot}. Call at ₹ ${LOOM.strike} for ₹ ${LOOM.call}, put at ₹ ${LOOM.strike} for ₹ ${LOOM.put}. Result per share at expiry (₹)`,
      head: ['Share price at expiry', 'Call bought', 'Call written', 'Put bought', 'Put written'],
      rows: ENDS.map((s, i) => [rs(s), ...(['callBought', 'callWritten', 'putBought', 'putWritten'] as const).map((k) => cells(RESULTS[k])[i] as string)]),
    },
  },
  {
    type: 'example',
    title: 'Worked example: two options on Himavati Looms',
    md: [
      `One share costs ₹ ${LOOM.spot}. Look at the last column but one of the table: the **put bought** for ₹ ${LOOM.put}.`,
      '',
      '**Share at ₹ 440.** You may sell for ₹ 500 what costs ₹ 440. **Pay-off:** 500 − 440 = ₹ 60. **Result:** 60 − 16 = **+₹ 44**. The writer of the put has −₹ 44.',
      '**Share at ₹ 580.** Nobody sells for ₹ 500 what brings ₹ 580. The put lapses. Pay-off nil, result **−₹ 16**.',
      '',
      '**Break-even prices.** Call: 500 + 24 = **₹ 524**. Put: 500 − 16 = **₹ 484**. They are the same for buyer and writer.',
      '',
      '**Words to keep apart.** **Pay-off** is what the option brings at expiry, before the premium. **Result** (gain or loss) is after the premium. Some exam papers write “net pay-off” for the result.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: fourPositions(LOOM.strike, LOOM.call, LOOM.put),
    alt: 'Four small charts of the result at expiry. A call bought loses 24 up to a share price of 500 and gains above 524. A call written gains 24 up to 500 and loses without limit above 524. A put bought gains below 484 and loses 16 above 500. A put written loses below 484 and gains 16 above 500.',
  },
  {
    type: 'why',
    md: [
      '**Why would anyone write options?**',
      'Each chart of a writer is the chart of the buyer turned upside down. What one gains, the other loses. The writer earns a small sum most of the time and now and then loses a large one, much like an insurer. An insurer spreads its risk over many houses and keeps reserves. A single writer of calls has neither. That is why exchanges ask for margin, and why “most options lapse” is no proof of an easy income.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What is a premium made of?**',
      '- An option is **in the money** if immediate use would bring a gain: a call when the share costs more than the exercise price, a put when it costs less. It is **at the money** if both prices are equal, and **out of the money** otherwise.',
      '- **Inner value** (also intrinsic value) = this gain, never below nil. **Time value** = premium − inner value.',
      `- A call at ₹ 460 on our share costs ₹ 57. Inner value 500 − 460 = 40, time value 57 − 40 = **${timeValue('call', 500, 460, 57)}**. If you need money, sell the call for ₹ 57. Its use would bring only ₹ 40.`,
      '',
      '**What moves the premium, all else being equal?**',
      '- **Share price up:** call dearer, put cheaper. **Higher exercise price:** call cheaper, put dearer.',
      '- **Larger expected swings (volatility):** both dearer.',
      '- **Higher risk-free rate:** call dearer, put cheaper, since the exercise price is worth less today.',
      '- **Dividend before expiry:** call cheaper, put dearer, since the share falls when it goes ex dividend.',
      '- **More time:** an American option is never worth less with a later date. For a European one this can fail: for example, a put deep in the money makes its holder wait for the money.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'The lowest value of a European call, shown by a sure gain',
    steps: [
      { title: 'Set the limit', md: `Share ₹ 500, exercise price ₹ 460, ₹ 1 at expiry is worth ₹ 0.98 today, no dividend. The call is worth at least 500 − 460 × 0.98 = **${rs(LOWEST)}**. It can never be worth more than the share.` },
      { title: 'Spot a quote below it', md: `Somebody offers the call for ₹ ${CHEAP.quote}. Sell a borrowed share (+500), buy the call (−44) and lend the rest, ₹ 456.` },
      { title: 'Go to the last day', md: `The loan brings 456 ÷ 0.98 = ₹ 465.31. You need a share to return. It costs you ₹ 460 at most, thanks to the call. **At least ${rs(SURE)} is left**, whatever the share does.` },
      { title: 'Draw the lesson', md: 'Everyone would do this until the premium has risen to its limit. An American call may be used at once, so it is never below its inner value either.' },
      { title: 'Turn it round for a put', md: 'A European put is worth at least the present value of the exercise price less the share price, never below nil, and at most the present value of the exercise price. An American put is worth at least its inner value and at most the exercise price.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do holders of shares use options?**',
      `You hold shares bought at ₹ 500. You may buy a put at ₹ ${GUARD.strike} for ₹ ${GUARD.premium} (**protective put**), or write a call at ₹ ${COVER.strike} for ₹ ${COVER.premium} (**covered call**).`,
      '',
      `- **Share at ₹ 400:** bare shares −100, with the put **${cells(GUARDED)[0] as string}**, with the call ${cells(COVERED)[0] as string}.`,
      `- **Share at ₹ 500:** bare shares 0, with the put ${cells(GUARDED)[2] as string}, with the call **${cells(COVERED)[2] as string}**.`,
      `- **Share at ₹ 600:** bare shares **+100**, with the put ${cells(GUARDED)[4] as string}, with the call ${cells(COVERED)[4] as string}.`,
      '',
      'The put is an insurance: it ends the loss at 500 − 480 + 9 = ₹ 29 and leaves the rise open. The covered call is a source of income: it softens a fall by ₹ 11 only and gives away the rise above ₹ 530. It is **not** a protection. Someone who has sold borrowed shares fears a rise and buys a call.',
      '',
      'Which one is best depends on what you fear and what you expect. No position wins at every price. Mixtures of several options follow in the topic “Option strategies”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Call and put', 'Call: right to buy at a fixed price. Put: right to sell at a fixed price.', 'A call at ₹ 500 is used when the share costs more than ₹ 500.', 'Thinking that a put is a duty to sell.'),
  card('c1', 'Buyer and writer', 'The buyer pays the premium and may choose. The writer keeps it and must perform if asked.', 'Premium ₹ 24: the writer has it for good.', 'Giving the writer a choice.'),
  card('c1', 'European and American', 'European: use on the last day only. American: use on any day up to it.', 'Read in the contract which kind it is.', 'Taking the names for places.'),
  card('c1', 'Option or forward?', 'A forward binds both sides and costs no premium. An option binds its writer only.', 'A sale that may fall through: take a put.', 'Hedging an uncertain sale with a forward.'),
  card('c2', 'In the money', 'Call: share price above the exercise price. Put: below it.', 'Share 500: call at 460 and put at 530.', 'Taking “in the money” for a profit. The premium is not looked at.'),
  card('c2', 'At and out of the money', 'At: both prices equal. Out of: immediate use would bring a loss.', 'Share 500: call at 530 is out of the money.', 'Using the rule for calls on puts.'),
  card('c3', 'Inner value', 'Gain from immediate use, never below nil. Call: S − X. Put: X − S. Also called intrinsic value.', 'Call at 460, share 500: 40.', 'Writing a minus figure for an option out of the money.'),
  card('c3', 'Time value', 'Premium − inner value. Highest at the money, nil at expiry. Also called extrinsic value.', '57 − 40 = 17.', 'Taking the whole premium of an option in the money.'),
  card('c3', 'Use early or sell?', 'Sell. Early use brings the inner value only.', 'Sale 57, use 40.', 'Forgetting two exceptions: a call just before a large dividend, and a put deep in the money.'),
  card('c4', 'Pay-off at expiry', 'Holder of a call: larger of S − X and nil. Holder of a put: larger of X − S and nil. Writer: the same with a minus sign.', 'Put at 500, share 440: 60.', 'Taking the premium off twice.'),
  card('c4', 'Result at expiry', 'Buyer: pay-off − premium. Writer: premium − pay-off.', '60 − 16 = 44 for the buyer, −44 for the writer.', 'Letting an option lapse because it does not cover its premium.'),
  card('c4', 'Options and leverage', 'A small sum moves with a whole share, so gains and losses in per cent are large.', 'Call for 24, share +16%: gain of 233%. Share unchanged: loss of 100%.', 'Showing the gain in per cent without the loss.'),
  card('c5', 'Break-even price', 'Call: X + premium. Put: X − premium. Same for buyer and writer.', '524 and 484.', 'Adding the premium for a put.'),
  card('c5', 'Largest loss of a buyer', 'The premium, that is, all that was paid.', '₹ 24 a share on the call.', 'Calling this safe: losing all of it is common.'),
  card('c5', 'Largest loss of a writer', 'Naked call: no limit. Put: exercise price − premium.', 'Put at 500 for 16: up to ₹ 484.', 'Calling the loss of a put writer unlimited.'),
  card('c6', 'What raises a call?', 'Higher share price, volatility and risk-free rate; lower exercise price; no dividend; for American calls also more time.', 'σ up: call dearer.', 'Thinking that risk lowers its value.'),
  card('c6', 'What raises a put?', 'Lower share price and risk-free rate; higher exercise price and volatility; a dividend; for American puts also more time.', 'Dividend before expiry: put dearer.', 'Thinking that volatility helps calls only.'),
  card('c7', 'Limits of a European call', 'At least S − present value of X (never below nil), at most S. Without dividend.', '500 − 460 × 0.98 = 49.20.', 'Taking the inner value of 40 for the limit.'),
  card('c7', 'Limits of a European put', 'At least present value of X − S (never below nil), at most present value of X. Without dividend.', '530 × 0.98 − 500 = 19.40.', 'Taking the inner value of 30 for the limit.'),
  card('c8', 'Protective put', 'Shares + put bought. Floor = X − premium. The rise stays open.', 'Put at 480 for 9: at least 471 a share.', 'Leaving the premium out of the largest loss.'),
  card('c8', 'Covered call', 'Shares + call written. Cap = X + premium. No floor.', 'Call at 530 for 11: at most 541 a share.', 'Calling it a protection.'),
  card('c8', 'Short sale and call', 'A bought call sets the highest price for buying the shares back.', 'Sold at 510, call at 530 for 22: loss of 42 at most.', 'Buying a put, which doubles the bet on a fall.'),
];

const wq: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A share costs ₹ 360. You hold a put with an exercise price of ₹ 375 that you bought for ₹ 22. How do you describe it?',
    hints: ['Two separate questions: does use bring money, and did you gain?'],
    working: 'Inner value: 375 − 360 = 15, so it is in the money. 15 − 22 = −7.',
    explanation: 'It is in the money by ₹ 15. If you used it now, you would still lose ₹ 7, as it cost ₹ 22.',
    choices: [
      'In the money by ₹ 15, but use at once would leave a loss of ₹ 7',
      ['Out of the money, since the share costs less than ₹ 375', 'Used the rule for calls.', 'A right to sell at ₹ 375 is worth something when the share costs ₹ 360.', 'key'],
      ['Out of the money by ₹ 7, since it cost more than it brings', 'Mixed the premium into the test.', 'Whether an option is in the money does not depend on the premium.'],
      ['In the money by ₹ 15, which is also your gain', 'Left out the premium.', '₹ 22 was paid for the put.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company writes puts on a share. Which sentence describes its position?',
    hints: ['Who pays whom today, and who decides later?'],
    working: 'The writer receives the premium and has the duty to buy at the exercise price if the holder asks.',
    explanation: 'It has received a premium and must buy the share at the exercise price if asked. It gains if the share does not fall.',
    choices: [
      ['It has paid a premium and may sell the share at the exercise price', 'Described the buyer of the put.', 'A writer is paid and has a duty.', 'key'],
      ['It has received a premium and must sell the share if asked', 'Described the writer of a call.', 'The holder of a put sells, so its writer buys.'],
      ['It has received a premium and may choose whether to buy', 'Gave the writer a choice.', 'Only the holder may choose.'],
      'It has received a premium and must buy the share if asked',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A share costs ₹ 400. A European put with an exercise price of ₹ 450 has a premium of ₹ 44. ₹ 1 at expiry is worth ₹ 0.97 today, and no dividend is due. A trader says: “The inner value is ₹ 50, so the put is ₹ 6 too cheap.” What is right?',
    hints: ['When does the holder of a European put receive the ₹ 450?'],
    working: 'Limit: 450 × 0.97 − 400 = 436.5 − 400 = 36.5. The premium of 44 is above it.',
    explanation: 'The put is not too cheap. Its holder has to wait for the ₹ 450, which are worth ₹ 436.50 today. The lower limit is ₹ 36.50.',
    choices: [
      ['The put is ₹ 6 too cheap, and buying and using it brings a sure gain', 'Used a European put before its last day.', 'It cannot be used today.', 'key'],
      ['The put is ₹ 7.50 too dear, since it is worth ₹ 36.50', 'Took a lower limit for the value.', 'The put may be worth more than its limit, as the share can still fall.'],
      'The put is not too cheap, since its lower limit is ₹ 36.50',
      ['The put is ₹ 4.50 too cheap, since its lower limit is ₹ 48.50', 'Discounted the difference of both prices.', 'Only the ₹ 450 lie in the future. The share price is a sum of today.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The writer of a put with an exercise price of ₹ 260 received ₹ 12. What are the largest gain and the largest loss per share?',
    hints: ['How far can a share fall at most?'],
    working: 'Largest gain: 12. Share at nil: 12 − 260 = −248.',
    explanation: 'Gain of ₹ 12 at most, loss of ₹ 248 at most. The loss has a limit, since a share cannot fall below nil. But it is more than twenty times the premium.',
    choices: [
      ['Gain of ₹ 12, loss without limit', 'Used the rule for a naked call.', 'A share price can rise without limit, but it cannot fall below nil.', 'key'],
      ['Gain of ₹ 248, loss of ₹ 12', 'Described the buyer.', 'The writer receives ₹ 12 and bears the fall.'],
      'Gain of ₹ 12, loss of ₹ 248',
      ['Gain of ₹ 12, loss of ₹ 260', 'Left out the premium.', 'The writer keeps ₹ 12 also in the worst case.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company announces a large extra dividend. The share will go ex dividend before its options expire. Nothing else changes, and the share price today stays the same. Which European options gain?',
    hints: ['What happens to the share price on the ex dividend day, and who receives the dividend?'],
    working: 'The share falls by about the dividend. Holders of options do not receive it. A lower share price at expiry helps puts.',
    explanation: 'The puts gain and the calls lose. The share will be cheaper at expiry than it would have been.',
    choices: [
      ['The calls gain, since the company is doing well', 'Read the news as a rise.', 'The share price today has not moved. The later price will be lower by the dividend.', 'key'],
      ['Calls and puts gain, since a dividend adds value', 'Gave the dividend to holders of options.', 'Only shareholders receive it.'],
      ['Neither gains, since the share price has not changed today', 'Looked at today only.', 'European options pay by the price at expiry.'],
      'The puts gain, since the share will fall on the ex dividend day',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A holder of shares at ₹ 700 writes a call at ₹ 740 for ₹ 15. Which result at expiry is possible?',
    hints: ['Work out the largest gain first.'],
    working: 'Largest gain: 740 − 700 + 15 = 55. Share at 650: −50 + 15 = −35.',
    explanation: 'A loss of ₹ 35 if the share falls to ₹ 650. The gain can never be more than ₹ 55.',
    choices: [
      ['A gain of ₹ 95 if the share rises to ₹ 780', 'Kept the rise above the exercise price.', 'At ₹ 780 the shares are called away at ₹ 740: the gain is ₹ 55.', 'key'],
      'A loss of ₹ 35 if the share falls to ₹ 650',
      ['A loss of ₹ 15 at most, however far the share falls', 'Took the premium for a floor.', 'The premium softens the fall. It does not end it.'],
      ['A loss of ₹ 25 if the share rises to ₹ 780', 'Looked at the call alone.', 'The call loses 40 − 15 = 25, but the share gains 80.'],
    ],
  },
];
const handwritten = handWritten(T, wq).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a right for a premium'),
  cardsLevel(T, 2, 'Cards: words, results, limits'),
  questionLevel(T, 3, 'recognition', 'Who may, who must', 10, 0.8, { templateIds: ['R04.who-holds-which-right-or-duty', 'R04.match-option-terms', 'R04.true-of-rights-and-duties', 'R04.which-option-is-in-the-money'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Pay-off, premium, result', 8, 0.7, { templateIds: ['R04.buyers-result-at-expiry', 'R04.writers-result-on-several-contracts', 'R04.break-even-of-one-option', 'R04.exercise-price-behind-a-break-even'], handwrittenIds: hwIds(T, 4) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What a premium is made of', 10, 0.7, { templateIds: ['R04.pair-of-options-in-the-money', 'R04.quote-with-the-most-time-value', 'R04.which-way-do-premiums-move', 'R04.three-statements-on-premiums', 'R04.tf-what-moves-a-premium', 'R04.lower-limit-of-a-european-option'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Options beside shares', 10, 0.7, { templateIds: ['R04.largest-loss-with-a-protective-put', 'R04.covered-call-at-expiry', 'R04.return-on-the-money-put-in'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 8, 'complex', 'Working back, limits, advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Option', definition: 'A contract that gives its buyer a right, but no duty, to buy or sell something at a fixed price up to or on a fixed day.' },
  { term: 'Call option', definition: 'The right to buy at the exercise price.' },
  { term: 'Put option', definition: 'The right to sell at the exercise price.' },
  { term: 'Premium', definition: 'The price of an option. The buyer pays it to the writer at the start and never gets it back.' },
  { term: 'Exercise price', definition: 'The price fixed in the option for buying or selling. Also called the strike price.' },
  { term: 'Holder', definition: 'The buyer of an option, who has the right. Is said to be long the option.' },
  { term: 'Writer', definition: 'The seller of an option, who has the duty. Is said to be short the option.' },
  { term: 'Expiry date', definition: 'The last day of an option. Also called maturity.' },
  { term: 'European option', definition: 'An option that can be used on its last day only.' },
  { term: 'American option', definition: 'An option that can be used on any day up to its last one.' },
  { term: 'In the money', definition: 'Said of an option whose immediate use would bring a gain, before the premium.' },
  { term: 'At the money', definition: 'Said of an option whose exercise price is equal to the price of the share.' },
  { term: 'Out of the money', definition: 'Said of an option whose immediate use would bring a loss.' },
  { term: 'Inner value', definition: 'The gain from immediate use, never below nil. Also called intrinsic value.' },
  { term: 'Time value', definition: 'Premium less inner value. Also called extrinsic value.' },
  { term: 'Pay-off', definition: 'What an option brings its holder at expiry, before the premium is taken off.' },
  { term: 'Break-even price', definition: 'The share price at expiry at which a position neither gains nor loses.' },
  { term: 'Naked option', definition: 'An option written without holding what may have to be delivered. Also called an uncovered option.' },
  { term: 'Protective put', definition: 'Shares together with a bought put on them. Also called a married put if both are bought at the same time.' },
  { term: 'Covered call', definition: 'Shares together with a written call on them.' },
  { term: 'Volatility', definition: 'How strongly the return on a share swings, measured as a yearly standard deviation.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Options: features, pay-off and value',
    summary: 'Calls and puts, buyers and writers, European and American options; in, at and out of the money; inner value and time value; pay-off, result and break-even price of the four basic positions; what moves a premium and in which direction; lower and upper limits of the value and the sure gain when a quote breaks them; and first uses beside a holding: protective put, covered call, and a call beside a short sale.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
