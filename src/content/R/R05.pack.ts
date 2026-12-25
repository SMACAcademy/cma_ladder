/**
 * R05 Option strategies: the topic pack. Reading a mixture of options, straddle and strangle, strip and strap, bull and
 * bear spreads, butterfly and its relatives, collar, and which view of the market each one fits.
 */
import { legsOf, netPremium, profile, resultAt, type Board, type Mix } from '@/generators/R/R05.shared';
import { rs } from '@/generators/R/R04.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { fourMixtures } from './R05.drawing';

const T = 'R05';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Reading a mixture of options', oneLiner: 'Work out each option at one share price, add them, and take the net premium off once.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Straddle and strangle', oneLiner: 'A call and a put: they gain from a large move in either direction.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Strip and strap', oneLiner: 'A straddle with a second put or a second call: more weight on one direction.', links: ['c2', 'c8'] },
  { id: 'c4', title: 'Bull spreads', oneLiner: 'Buy the lower exercise price, write the higher one. For a moderate rise.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Bear spreads', oneLiner: 'Buy the higher exercise price, write the lower one. For a moderate fall.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Butterfly and its relatives', oneLiner: 'Two options written in the middle, one bought on each side. For a calm share.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'Collar', oneLiner: 'Shares, a put bought below and a call written above: a floor and a cap.', links: ['c4', 'c8'] },
  { id: 'c8', title: 'From a view to a strategy', oneLiner: 'Direction, size of the move, and the loss that can be borne decide.', links: ['c2', 'c6'] },
];

/** The quotes of the lesson. */
export const BOARD: Board = { spot: 600, strikes: [560, 600, 640], calls: [57, 34, 18], puts: [13, 30, 54], gap: 40 };
export const ENDS = [480, 540, 580, 600, 620, 660, 720] as const;
export const of = (m: Mix) => ({ legs: legsOf(m, BOARD), net: netPremium(legsOf(m, BOARD)), ...profile(legsOf(m, BOARD)) });
export const row = (m: Mix): number[] => ENDS.map((s) => resultAt(legsOf(m, BOARD), s));
const cell = (x: number) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : '0');
const byPrice = (ms: readonly Mix[]) => ENDS.map((s, i) => [rs(s), ...ms.map((m) => cell(row(m)[i] as number))]);
const [LO, MID, HI] = BOARD.strikes;

const drawing = fourMixtures([
  { title: 'Straddle', legs: of('straddle').legs, bends: [MID], marks: [{ at: MID, text: '600', place: 'over' }, { at: 536, text: '536', place: 'under', side: -1 }, { at: 664, text: '664', place: 'under', side: 1 }, { at: MID, text: '−64', place: 16 }] },
  { title: 'Strangle', legs: of('strangle').legs, bends: [LO, HI], marks: [{ at: LO, text: '560', place: 'over' }, { at: HI, text: '640', place: 'over' }, { at: 529, text: '529', place: 'under', side: -1 }, { at: 671, text: '671', place: 'under', side: 1 }, { at: MID, text: '−31', place: 16 }] },
  { title: 'Bull spread', legs: of('bullCalls').legs, bends: [LO, HI], marks: [{ at: LO, text: '560', place: 16 }, { at: HI, text: '640', place: 'under' }, { at: 599, text: '599', place: 'over', side: -1 }, { at: 520, text: '−39', place: 16 }, { at: 672, text: '+41', place: -7 }] },
  { title: 'Butterfly', legs: of('butterfly').legs, bends: [LO, MID, HI], marks: [{ at: LO, text: '560', place: 17 }, { at: MID, text: '600', place: 'under' }, { at: HI, text: '640', place: 17 }, { at: MID, text: '+33', place: -7 }, { at: 520, text: '−7', place: 17 }] },
], 490, 710);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'You bought the straddle of the example for ₹ 64. At expiry the share costs ₹ 640. What is your result per share?',
    hints: ['Which option is used, and what was paid for both?'],
    working: 'Call: 640 − 600 = 40. Put lapses. 40 − 64 = −24.',
    explanation: 'A loss of ₹ 24. The share has moved by ₹ 40, but the straddle needs a move of more than ₹ 64.',
    choices: [
      ['A gain of ₹ 6', 'Took off the premium of the call only.', 'The put cost ₹ 30 and lapses. It has to be paid for too.', 'key'],
      ['A gain of ₹ 40', 'Left out the premiums.', '₹ 64 was paid for both options.'],
      'A loss of ₹ 24',
      ['A loss of ₹ 64', 'Let both options lapse.', 'The call brings ₹ 40.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'With the same quotes, someone writes the call at ₹ 560 and buys the call at ₹ 640. What do you call this, and when does it do best?',
    hints: ['Is money paid or received at the start? When is it kept?'],
    working: 'Received 57 − 18 = 39. It is kept in full if both calls lapse, that is, at ₹ 560 or below. At ₹ 640 or above: 39 − 80 = −41.',
    explanation: 'It is a bear spread with calls. It does best at ₹ 560 or below, with a gain of ₹ 39.',
    choices: [
      ['A bull spread, best at ₹ 640 or above', 'Looked at the kind of option only.', 'A bull spread buys the lower exercise price. Here it is written.', 'key'],
      ['A bear spread, best at ₹ 640 or above', 'Read the direction the wrong way round.', 'At ₹ 640 or above it loses ₹ 41.'],
      ['A strangle, best far away from ₹ 600', 'Took two exercise prices for a strangle.', 'A strangle has a call and a put.'],
      'A bear spread, best at ₹ 560 or below',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One option is a word, a strategy is a sentence**',
      'With a single call you say: “I expect a rise.” With two or three options you can say more: “I expect a large move but do not know which way”, or “I expect a small rise and will give up the rest”.',
      '',
      `All examples here use one share of Kasturi Ceramics at **₹ ${MID}** and these premiums:`,
      `- Exercise price ₹ ${LO}: call ${BOARD.calls[0]}, put ${BOARD.puts[0]}`,
      `- Exercise price ₹ ${MID}: call ${BOARD.calls[1]}, put ${BOARD.puts[1]}`,
      `- Exercise price ₹ ${HI}: call ${BOARD.calls[2]}, put ${BOARD.puts[2]}`,
      '',
      '**Three steps solve every question:**',
      '- Net premium: what was paid for bought options less what came in for written ones.',
      '- Pay-off of each option at the share price asked for. A written option counts with a minus sign.',
      '- Result = all pay-offs − net premium.',
      '',
      '**Bought or written?** A strategy that only buys options can lose the premiums and no more, but this is all the money. A strategy that writes a **call** without cover can lose without limit. A put written without cover can cost its exercise price less the premium. Look for the uncovered call first.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: four ways to bet on a large move',
    md: [
      '**Straddle:** call and put at ₹ 600. Cost 34 + 30 = **₹ 64**. Break-even prices 600 − 64 = **₹ 536** and 600 + 64 = **₹ 664**. Largest loss ₹ 64, at exactly ₹ 600.',
      '',
      '**Strangle:** put at ₹ 560 and call at ₹ 640. Cost 13 + 18 = **₹ 31**. Break-even prices 560 − 31 = **₹ 529** and 640 + 31 = **₹ 671**. It is cheaper, but the whole cost is lost anywhere between ₹ 560 and ₹ 640.',
      '',
      '**Strip:** one call and **two puts** at ₹ 600. Cost 34 + 2 × 30 = **₹ 94**. Below ₹ 600 two puts work: 600 − 94 ÷ 2 = **₹ 553**. Above it one call works: 600 + 94 = **₹ 694**.',
      '',
      '**Strap:** **two calls** and one put at ₹ 600. Cost 2 × 34 + 30 = **₹ 98**. Break-even prices 600 − 98 = **₹ 502** and 600 + 98 ÷ 2 = **₹ 649**.',
      '',
      'Memory aid: a stri**p** has the extra **p**ut.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: { caption: 'Large moves: result per share at expiry (₹)', head: ['Share price', 'Straddle', 'Strangle', 'Strip', 'Strap'], rows: byPrice(['straddle', 'strangle', 'strip', 'strap']) },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why is a straddle before big news no safe gain?**',
      'Everyone knows the date of the news. Buyers bid the premiums up until the expected move is paid for. After the news the swings die down, and the time value of both options melts at once. You gain only if the move is **larger than the market thought**.',
      '',
      'The writer of a straddle holds the other side: ₹ 64 at most if the share stands still, and a loss without limit if it runs. Writers often gain, but a single jump can take the gains of years.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: drawing,
    alt: 'Four small charts of the result at expiry. The straddle has the shape of a V with its lowest point of minus 64 at 600 and gains outside 536 and 664. The strangle has a flat bottom of minus 31 between 560 and 640 and gains outside 529 and 671. The bull spread rises from minus 39 at 560 to plus 41 at 640 and is flat outside. The butterfly has a peak of plus 33 at 600 and loses 7 outside 560 and 640.',
  },
  {
    type: 'table',
    table: { caption: 'Limited gain and limited loss: result per share at expiry (₹)', head: ['Share price', 'Bull spread, calls', 'Bear spread, puts', 'Butterfly, calls', 'Shares with collar'], rows: byPrice(['bullCalls', 'bearPuts', 'butterfly', 'collar']) },
  },
  {
    type: 'steps',
    title: 'Four strategies with a floor and a ceiling',
    steps: [
      { title: 'Bull spread: a moderate rise', md: 'Buy the **lower** exercise price, write the **higher** one, both calls or both puts. With calls: 57 − 18 = **₹ 39 paid**. Largest loss 39 (at ₹ 560 or below), largest gain 80 − 39 = **41** (at ₹ 640 or above), break-even 560 + 39 = **₹ 599**. With puts: 54 − 13 = ₹ 41 received, which is then the largest gain.' },
      { title: 'Bear spread: a moderate fall', md: 'Buy the **higher** exercise price, write the **lower** one. With puts: 54 − 13 = **₹ 41 paid**. Largest gain 80 − 41 = **39** (at ₹ 560 or below), break-even 640 − 41 = **₹ 599**. With calls it brings in ₹ 39 at the start.' },
      { title: 'Butterfly: a calm share', md: 'Buy one call at ₹ 560 and one at ₹ 640, write **two** at ₹ 600: 57 − 2 × 34 + 18 = **₹ 7 paid**. Largest gain 40 − 7 = **33** at exactly ₹ 600. Gain between ₹ 567 and ₹ 633. Elsewhere a loss of ₹ 7 at most.' },
      { title: 'Collar: a holding with a floor and a cap', md: 'Hold the share, buy the put at ₹ 560, write the call at ₹ 640: 18 − 13 = **₹ 5 received**. You end with at least 560 + 5 = **₹ 565** and at most 640 + 5 = **₹ 645** a share. If both premiums are equal, it is called a zero-cost collar. It still costs the rise above the cap.' },
      { title: 'Check yourself', md: 'In a spread with two exercise prices, largest gain + largest loss = their difference: 41 + 39 = 80. If not, look for a wrong sign.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is there no best strategy?**',
      'Each mixture gives something up to get something. Ask three questions, in this order:',
      '- **Which loss can be borne?** This rules out uncovered written options for most people.',
      '- **Large or small move?** Large: buy options. Small: butterfly, or written options with a limit.',
      '- **Is the direction known?** Rise: bull spread or strap. Fall: bear spread or strip. Unknown: straddle or strangle.',
      '',
      '**Names you may meet.** A **condor** is a butterfly with a flat top, built from four exercise prices. An **iron butterfly** is a written straddle with a call and a put bought further out. A **box spread** is a bull spread with calls and a bear spread with puts at the same two prices. It always pays their difference, so it is a loan in disguise. **Vertical** spreads have two exercise prices, **horizontal** or **calendar** spreads two dates, **diagonal** spreads both.',
      '',
      'Real life adds dealing costs on every option, margin for written ones, and early use of American options by the other side.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Result of a mixture', 'Sum of all pay-offs − net premium. Written options count with a minus sign.', 'Bull spread at 660: 100 − 20 − 39 = 41.', 'Taking the premium off for each option that is used, but not for those that lapse.'),
  card('c1', 'Net premium', 'Premiums paid − premiums received. It may be below nil.', '57 − 18 = 39 paid.', 'Adding the premium of a written option.'),
  card('c1', 'Box spread', 'Bull spread with calls + bear spread with puts, same two prices. Pays their difference at any share price.', 'Pays 80. Fair price: present value of 80.', 'Thinking that it needs a view of the market.'),
  card('c2', 'Straddle', 'Call and put with the same exercise price. Bought for a large move.', '34 + 30 = 64.', 'Thinking that any move brings a gain.'),
  card('c2', 'Break-even prices of a straddle', 'Exercise price ± both premiums.', '536 and 664.', 'Using one premium on each side.'),
  card('c2', 'Strangle', 'Put bought below, call bought above. Cheaper than a straddle, but needs a larger move.', '13 + 18 = 31. Break-even 529 and 671.', 'Counting the premiums from today’s share price.'),
  card('c2', 'Short straddle, short strangle', 'Both options written. Gain: the premiums, if the share stays calm. Loss: without limit.', 'At most +64, at 720 already −56.', 'Calling it an income without risk.'),
  card('c3', 'Strip', 'One call and two puts. Large move, a fall more likely.', 'Cost 94. Break-even 553 and 694.', 'Mixing it up with the strap. The strip has the extra put.'),
  card('c3', 'Strap', 'Two calls and one put. Large move, a rise more likely.', 'Cost 98. Break-even 502 and 649.', 'Dividing the cost by two on both sides.'),
  card('c4', 'Bull spread', 'Buy the lower exercise price, write the higher one. Moderate rise.', 'Calls at 560 and 640.', 'Thinking that it must be built with calls.'),
  card('c4', 'Bull spread with calls: limits', 'Loss: net premium. Gain: difference of prices − net premium.', '39 and 80 − 39 = 41.', 'Taking the full difference for the gain.'),
  card('c4', 'Bull spread with puts: limits', 'Gain: net premium received. Loss: difference of prices − net premium.', 'Gain 41, loss 39.', 'Calling the money of the first day a sure gain.'),
  card('c5', 'Bear spread', 'Buy the higher exercise price, write the lower one. Moderate fall.', 'Put bought at 640, put written at 560.', 'Writing the higher put, which is a bull spread.'),
  card('c5', 'Break-even price of a spread', 'With calls: lower price + net premium. With puts: higher price − net premium.', '560 + 39 = 599. 640 − 41 = 599.', 'Starting from the other exercise price.'),
  card('c6', 'Butterfly', 'One bought at each outer price, two written in the middle. Calls or puts.', '57 − 2 × 34 + 18 = 7.', 'Writing only one in the middle.'),
  card('c6', 'Gain and loss of a butterfly', 'Largest gain at the middle price: gap − net premium. Loss: net premium, outside the outer prices.', '40 − 7 = 33 and 7.', 'Letting the loss grow above the highest price.'),
  card('c6', 'Condor and iron butterfly', 'Condor: four exercise prices, flat top. Iron butterfly: written straddle + call and put bought further out.', 'Written at 590 and 610, bought at 570 and 630.', 'Taking a written strangle for a condor. It has no limit on the loss.'),
  card('c7', 'Collar', 'Shares + put bought below + call written above.', 'At least 565, at most 645 a share.', 'Believing that a zero-cost collar costs nothing. It costs the rise above the cap.'),
  card('c8', 'Large move, direction unknown', 'Buy a straddle or a strangle, if the move will be larger than the premiums allow for.', 'A court ruling.', 'Buying after everybody else has bid the premiums up.'),
  card('c8', 'Small move expected', 'Butterfly, condor or collar on a holding. Uncovered written options only with eyes open.', 'A share without news.', 'Buying options, whose time value melts.'),
  card('c8', 'Vertical, calendar, diagonal', 'Two exercise prices; two dates; both.', 'A bull spread is a vertical spread.', 'Valuing a calendar spread as if both options ended together.'),
];

const wq: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A share stands at ₹ 420. An investor buys one call and two puts, all at ₹ 420. What is the view behind this?',
    hints: ['Which side pays twice?'],
    working: 'Two puts: the gain from a fall grows twice as fast. The call still gains from a large rise.',
    explanation: 'A large move is expected, and a fall is thought more likely than a rise. The mixture is a strip.',
    choices: [
      ['A large move, with a rise more likely', 'Mixed up strip and strap.', 'Two puts put the weight on a fall.', 'key'],
      'A large move, with a fall more likely',
      ['A small fall and nothing more', 'Forgot the cost of three options.', 'A small fall does not bring back three premiums.'],
      ['A share that stands still', 'Turned the view round.', 'At ₹ 420 all three premiums are lost.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A put at ₹ 250 costs ₹ 6 and a put at ₹ 270 costs ₹ 15. An investor sets up a bull spread with them. What are the largest gain and loss per share?',
    hints: ['Which put is written? Is money paid or received?'],
    working: 'Buy at 250 (−6), write at 270 (+15): received 9. At 250 or below: 9 − 20 = −11.',
    explanation: 'Gain of ₹ 9 if the share ends at ₹ 270 or above, loss of ₹ 11 if it ends at ₹ 250 or below.',
    choices: [
      ['Gain of ₹ 11, loss of ₹ 9', 'Treated the net premium as paid.', 'The put at ₹ 270 is written, so more is received than paid.', 'key'],
      ['Gain of ₹ 20, loss of ₹ 9', 'Left the net premium out of the gain.', 'The gain is what is received at the start.'],
      ['Gain of ₹ 9, loss of ₹ 20', 'Left the net premium out of the loss.', 'The ₹ 9 received softens the loss.'],
      'Gain of ₹ 9, loss of ₹ 11',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An investor buys calls at ₹ 90 and ₹ 110 for ₹ 14 and ₹ 3, and writes two calls at ₹ 100 for ₹ 7 each. At expiry the share costs ₹ 125. What is the result per share?',
    hints: ['Four calls are used at this price. Add them with their signs.'],
    working: 'Net premium 14 + 3 − 14 = 3. Pay-off 35 − 2 × 25 + 15 = 0. Result −3.',
    explanation: 'A loss of ₹ 3. Above the highest exercise price the four calls cancel out, however far the share rises.',
    choices: [
      ['A loss of ₹ 18, since two written calls are used', 'Left out the call at ₹ 110.', 'It brings ₹ 15 and closes the gap.', 'key'],
      'A loss of ₹ 3, the net premium',
      ['A gain of ₹ 7, the largest gain', 'Took the peak for the result.', 'It is reached only if the share ends at ₹ 100.'],
      ['A gain of ₹ 32, from the call at ₹ 90', 'Left out the written calls.', 'Their holders receive 2 × 25 = ₹ 50.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'You hold a share that costs ₹ 900. You buy a put at ₹ 860 for ₹ 21 and write a call at ₹ 960 for ₹ 21. Which statement is right?',
    hints: ['What do you have at ₹ 700, and what at ₹ 1,100?'],
    working: 'Net premium nil. Lowest 860, highest 960. At ₹ 1,100 the bare share would bring 140 more.',
    explanation: 'You will have between ₹ 860 and ₹ 960. The protection costs no cash, but it costs any rise above ₹ 960.',
    choices: [
      'You will have at least ₹ 860 and at most ₹ 960',
      ['You will have at least ₹ 860 and keep every rise', 'Forgot the written call.', 'Above ₹ 960 the share is called away.', 'key'],
      ['You will have at least ₹ 839 and at most ₹ 981', 'Put each premium on one end only.', 'Both premiums change hands, and they cancel out.'],
      ['You will have ₹ 900, whatever the share does', 'Took a collar for a sale.', 'Between ₹ 860 and ₹ 960 you still bear every move.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Someone writes a straddle at ₹ 350 for ₹ 41 in all. Which sentence describes the risk?',
    hints: ['Think of a takeover bid at ₹ 600.'],
    working: 'At ₹ 600 the call costs the writer 250. 41 − 250 = −209.',
    explanation: 'The gain is ₹ 41 at most. The loss has no limit if the share rises, and can reach 350 − 41 = ₹ 309 if it falls to nil.',
    choices: [
      ['The loss is ₹ 41 at most, since both options were sold for this', 'Gave the writer the limit of the buyer.', 'The writer has received ₹ 41 and may have to pay any sum.', 'key'],
      ['There is no risk, since the share cannot rise and fall at the same time', 'Took one lapsing option for safety.', 'The other option is enough for a large loss.'],
      'The gain is ₹ 41 at most, and the loss has no limit',
      ['The loss is ₹ 309 at most, since a share cannot fall below nil', 'Looked at the fall only.', 'A rise has no end, and the call is not covered.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'An analyst is sure that a share at ₹ 500 will move by about ₹ 30 after its results, but does not know which way. A straddle at ₹ 500 costs ₹ 46. The analyst could also buy a butterfly with calls at ₹ 450, ₹ 500 and ₹ 550 for ₹ 11. What follows from the analyst’s own view?',
    conventions: ['Results at expiry per share. The move is taken as ₹ 30 up or down.'],
    hints: ['Work out both results at ₹ 470 and at ₹ 530.'],
    working: 'Straddle: 30 − 46 = −16. Butterfly at 470: 20 − 11 = 9. At 530: 80 − 60 − 11 = 9.',
    explanation: 'The butterfly gains ₹ 9 in both cases, the straddle loses ₹ 16. A move of ₹ 30 is smaller than the one that the premiums allow for.',
    choices: [
      ['Buy the straddle, since the direction is not known', 'Judged by the direction only.', 'The straddle needs a move of more than ₹ 46.', 'key'],
      ['Buy the butterfly, since it gains ₹ 39 in both cases', 'Took the largest gain.', 'It is reached at ₹ 500 only. At ₹ 470 or ₹ 530 it is ₹ 9.'],
      ['Buy neither, since both lose after a move of ₹ 30', 'Misread the butterfly.', 'It gains between ₹ 461 and ₹ 539.'],
      'Buy the butterfly, since it gains ₹ 9 in both cases',
    ],
  },
];
const handwritten = handWritten(T, wq).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: mixtures of options'),
  cardsLevel(T, 2, 'Cards: names, limits, views'),
  questionLevel(T, 3, 'recognition', 'Know them by their legs', 10, 0.8, { templateIds: ['R05.straddle-strangle-strip-or-strap', 'R05.match-names-and-legs', 'R05.true-of-mixtures', 'R05.which-strategy-fits-the-view'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First results at expiry', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Straddle, strangle, strip, strap', 8, 0.7, { templateIds: ['R05.break-even-of-a-straddle-or-strangle', 'R05.break-even-of-a-strip-or-strap', 'R05.result-of-a-strip-or-strap'], handwrittenIds: hwIds(T, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Bull and bear spreads', 10, 0.7, { templateIds: ['R05.result-of-a-bear-spread', 'R05.largest-gain-or-loss-of-a-spread', 'R05.break-even-of-a-spread', 'R05.tf-on-mixtures'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Butterfly and collar', 10, 0.7, { templateIds: ['R05.result-of-a-butterfly', 'R05.result-with-a-collar', 'R05.lowest-and-highest-worth-with-a-collar', 'R05.three-statements-on-mixtures'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Ranges, chances and choices', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Net premium', definition: 'Premiums paid for bought options less premiums received for written ones. Paid: net debit. Received: net credit.' },
  { term: 'Straddle', definition: 'One call and one put with the same exercise price and the same last day.' },
  { term: 'Strangle', definition: 'One put and one call with different exercise prices, mostly both out of the money.' },
  { term: 'Strip', definition: 'One call and two puts with the same exercise price.' },
  { term: 'Strap', definition: 'Two calls and one put with the same exercise price.' },
  { term: 'Vertical spread', definition: 'Two calls or two puts with the same last day and different exercise prices, one bought and one written.' },
  { term: 'Bull spread', definition: 'A vertical spread that gains from a moderate rise: the lower exercise price is bought, the higher one written.' },
  { term: 'Bear spread', definition: 'A vertical spread that gains from a moderate fall: the higher exercise price is bought, the lower one written.' },
  { term: 'Butterfly', definition: 'Three exercise prices at equal distances: one option bought at each outer price, two written in the middle.' },
  { term: 'Iron butterfly', definition: 'A written straddle together with a put bought below and a call bought above.' },
  { term: 'Condor', definition: 'Four exercise prices: the two inner options are written, the two outer ones bought. Its gain has a flat top.' },
  { term: 'Box spread', definition: 'A bull spread with calls and a bear spread with puts at the same two exercise prices. Its pay-off is fixed.' },
  { term: 'Calendar spread', definition: 'Two options with the same exercise price and different last days. Also called a horizontal or time spread.' },
  { term: 'Diagonal spread', definition: 'Two options that differ in both exercise price and last day.' },
  { term: 'Collar', definition: 'Shares with a put bought below and a call written above the share price.' },
  { term: 'Zero-cost collar', definition: 'A collar in which the premium of the call pays for the put.' },
  { term: 'Leg', definition: 'One of the options, or the share, in a strategy.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Option strategies',
    summary: 'Straddle, strangle, strip and strap; bull and bear spreads with calls and with puts; the butterfly and its relatives; the collar; and the box spread: how each is built, what it costs, its largest gain and loss, its break-even prices, its result over a range of share prices, and the view of the market that it fits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
