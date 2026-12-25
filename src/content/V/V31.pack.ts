/**
 * V31 Asset allocation, active and passive: the topic pack. From goals to a mix, four kinds of allocation, rebalancing,
 * buy and hold, constant mix and constant proportion over runs of prices, and active against passive after costs.
 */
import { buyAndHold, constantMix, constantProportion, grown, partOfFirst, satelliteNeeds, tradeTo } from '@/engine/investment/allocation';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { planCurves } from './V31.drawing';

const T = 'V31';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'From goals to a mix', oneLiner: 'Goals and limits first, then classes, then single holdings, then the watch over them.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Four kinds of asset allocation', oneLiner: 'Integrated, strategic, tactical, insured: they differ in what makes the mix change.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Drift and rebalancing', oneLiner: 'Trade = target part × total today − value held today.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Buy and hold, and constant mix', oneLiner: 'One never trades. The other sells after a rise and buys after a fall.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Constant proportion: floor and multiple', oneLiner: 'Money in shares = multiple × (total − floor).', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Which plan wins in which market', oneLiner: 'Trends favour constant proportion, turns favour a constant mix.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Active, passive, and a core with satellites', oneLiner: 'Before costs, all active investors together earn the market. After costs, less.', links: ['c1', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** A trust with ₹ 100 lakh. */
export const TRUST = { pays: 4, prices: 5, runs: 0.5, bonds: 7, shares: 12 };
export const NEED = TRUST.pays + TRUST.prices + TRUST.runs;
export const PART = (NEED - TRUST.bonds) / (TRUST.shares - TRUST.bonds);
export const YEAR = grown([100 * PART, 100 * (1 - PART)], [30, 6]);
export const DRIFT = partOfFirst(YEAR);
export const SELL = -tradeTo(PART, YEAR[0] as number, YEAR[1] as number);
/** Three plans that all start with 60 out of 100 in shares: index 100, then two moves. */
export const MARKETS = [
  { name: 'Down and back: 100, 80, 100', moves: [-20, 25] },
  { name: 'Up and up: 100, 125, 150', moves: [25, 20] },
  { name: 'Down and down: 100, 80, 60', moves: [-20, -25] },
];
export const FLOOR = 70;
export const ENDS = MARKETS.map(({ moves }) => [buyAndHold(100, 60, moves), constantMix(100, 0.6, moves), constantProportion(100, FLOOR, 2, moves)].map((s) => s[2]?.total as number));
export const SATELLITES = satelliteNeeds(0.2, 0.2, 1.5);
const d = (x: number) => String(Number(toDecimals(x, 1)));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example, the constant proportion plan starts with ₹ 60 in shares and ₹ 40 in bills. Its floor is ₹ 70 and its multiple is 2. The index falls from 100 to 80. What does the plan do?',
    hints: ['Total now: 48 + 40. What is the new cushion?'],
    working: 'Total 88, cushion 18, shares wanted 2 × 18 = 36. Shares held: 48.',
    explanation: 'It sells shares for ₹ 12. The cushion has shrunk from 30 to 18, and the shares have to follow.',
    choices: [
      ['It buys shares for ₹ 4.80', 'Followed the constant mix.', '60% of 88 is 52.80. This plan looks at the cushion.', 'key'],
      'It sells shares for ₹ 12',
      ['It sells shares for ₹ 24', 'Compared with the shares of the start.', 'The shares are already down from 60 to 48.'],
      ['It does nothing, as 88 is above the floor', 'Waited for the floor.', 'The plan trades on the way, so that the floor is never broken.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A fund keeps 80% in an index core at a cost of 0.2% and 20% with active managers at 1.5%. By how much must the managers beat the index before their costs, so that the whole fund draws level with it?',
    hints: ['Costs of the whole ÷ part of the satellites.'],
    working: '0.8 × 0.2 + 0.2 × 1.5 = 0.46. 0.46 ÷ 0.2 = 2.3.',
    explanation: 'By 2.3 points. They have to earn their own costs and those of the core.',
    choices: [
      ['1.5 points', 'Counted only the costs of the managers.', 'The core costs money too and cannot earn it back.', 'key'],
      ['0.46 points', 'Gave the costs of the whole.', 'Only a fifth of the money can earn them.'],
      ['1.7 points', 'Added the two rates.', 'The core is four times as large as the satellites, so its cost weighs 0.8 against 0.2.'],
      '2.3 points',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Most people begin with the question “Which share shall I buy?”. It is the last question and not the first.',
      '- **Goals and limits:** what is the money for, when is it needed, which loss can be borne?',
      '- **Asset allocation:** which part goes into shares, bonds, gold and deposits?',
      '- **Selection:** which single holdings fill each class?',
      '- **Review:** have weights, goals or facts changed?',
      '',
      '**Four kinds of allocation** differ in what makes the mix change:',
      '- **Strategic:** nothing but new long-run figures. The mix is restored from time to time.',
      '- **Tactical:** a view on the markets. The shift is meant for a while.',
      '- **Insured:** the wealth above a floor. No forecast is needed.',
      '- **Integrated:** markets and investor are both weighed anew.',
      '',
      'A mix that moves by a rule while prices move is also called **dynamic**. The insured kind is its best-known form. Names differ between books: some call each regular change dynamic, tactical shifts included. So ask what makes the mix change, and do not go by the name alone.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a trust finds its mix',
    md: [
      'A trust has ₹ 100 lakh. It pays out 4% a year, prices rise by 5%, and running it costs 0.5%.',
      `- **Needed return** (added up simply): 4 + 5 + 0.5 = **${NEED}%**`,
      `- Bonds promise 7% and shares 12%. **Part in shares:** (9.5 − 7) ÷ (12 − 7) = **${d(PART * 100)}%**`,
      '',
      '**A year later.** Shares gained 30% and bonds 6%.',
      '- Shares: 50 × 1.30 = 65. Bonds: 50 × 1.06 = 53. Total: 118',
      `- Weight of shares: 65 ÷ 118 = **${d(DRIFT * 100)}%**. Nobody decided this. It is drift.`,
      `- Target: 50% of 118 = 59. **Sell shares for ₹ ${d(SELL)} lakh** and buy bonds.`,
      '',
      'Many investors trade only when a weight leaves a **band**, such as 45% to 55%. New savings or payments can do a part of the work without any sale.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Three plans, three markets',
    md: [
      'All three plans start with ₹ 60 in shares and ₹ 40 in treasury bills. The bills keep their value here.',
      '- **Buy and hold** never trades.',
      '- **Constant mix** goes back to 60% after each move.',
      '- **Constant proportion** holds 2 × (total − 70) in shares.',
      '',
      '**The first market step by step.** The index falls from 100 to 80. All plans hold 48 + 40 = 88.',
      '- Constant mix: 60% of 88 = 52.80. It **buys** for 4.80.',
      '- Constant proportion: 2 × 18 = 36. It **sells** for 12.',
      '',
      'Then the index goes back to 100, a rise of 25%.',
      '- Buy and hold: 60 + 40 = 100',
      '- Constant mix: 66 + 35.20 = 101.20',
      '- Constant proportion: 45 + 52 = 97',
    ].join('\n'),
    table: {
      caption: 'Worth at the end, out of ₹ 100',
      head: ['Index', 'Buy and hold', 'Constant mix', 'Constant proportion'],
      rows: MARKETS.map((m, i) => { const xs = ENDS[i] as number[]; const top = Math.max(...xs); return [m.name, ...xs.map((x) => (x === top ? `**${d(x)}**` : d(x)))]; }),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: planCurves([
      { name: 'Constant proportion', worth: (i) => FLOOR + (100 - FLOOR) * (i / 100) ** 2, dash: '7 4' },
      { name: 'Buy and hold', worth: (i) => 40 + 0.6 * i },
      { name: 'Constant mix', worth: (i) => 100 * (i / 100) ** 0.6, dash: '2 4' },
    ]),
    alt: 'The worth of three plans against the level of the index, if it goes straight from 100 to this level and the plans trade all the time. Buy and hold is a straight line. The constant proportion plan bends upwards: it lies above the line at both ends and never falls below 70. The constant mix bends downwards and lies below the line at both ends.',
  },
  {
    type: 'steps',
    title: 'Floor, cushion and multiple',
    steps: [
      { title: 'Floor', md: 'The sum that must never be lost. If ₹ 107 lakh are needed in one year and bonds pay 7%, the floor today is ₹ 100 lakh.' },
      { title: 'Cushion', md: 'Total − floor. This is what may be put at risk.' },
      { title: 'Multiple', md: 'Money in shares = multiple × cushion. A multiple of 1 is buy and hold.' },
      { title: 'Trade', md: 'After a rise the cushion grows faster than the shares: buy. After a fall it shrinks faster: sell.' },
      { title: 'Danger', md: 'A sudden fall of more than **1 ÷ multiple** breaks the floor. With 5, this is a fall of 20% before anybody can trade.' },
      { title: 'Price of safety', md: 'Each turn of the market costs money. If the floor is reached, all money lies in safe assets, and a later rise is missed.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Active and passive investing',
      head: ['Point', 'Active', 'Passive'],
      rows: [
        ['View of prices', 'Some are wrong, and this can be found out', 'They hold most of what is known'],
        ['Ways', 'Timing, change of sectors, choice of shares, a special style', 'A wide holding that follows an index'],
        ['Trades', 'Many', 'Few'],
        ['Yearly cost', 'Higher: research, managers and trades', 'Lower: no research and few trades'],
        ['Before costs, as a group', 'Return of the market', 'Return of the market'],
        ['Main risk', 'Falling behind the market, besides the market’s own risk', 'The market’s own risk'],
        ['Both together', 'Satellites: small parts where a lead is expected', 'Core: the large part, at low cost'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the average active investor fall behind the index?**',
      'It sounds like an insult to skilled people. It is only a sum.',
      'All shares of a market belong to somebody. Passive investors hold a slice of everything, so they earn the return of the market. What is left over is held by the active investors. It must have the same return, as both parts together are the market.',
      'So if one active investor is ahead, another one is behind. Then the costs come off, and they are higher for the active group.',
      'This tells nothing about one single manager. Some may have skill. How to test it is the subject of “Measures of portfolio performance”, and whether prices leave room for it that of “Efficient market hypothesis”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Order of the steps', 'Goals and limits, classes, single holdings, review.', 'School fees in six years, then 40% shares, then an index fund.', 'Starting with a share tip.'),
  card('c1', 'Return that a trust needs', 'Payments + rise of prices + running costs, added up simply.', '4 + 5 + 0.5 = 9.5%.', 'Forgetting the rise of prices.'),
  card('c1', 'Part in shares for a goal', '(Needed return − bonds) ÷ (shares − bonds).', '2.5 ÷ 5 = 50%.', 'Dividing by the return of shares.'),
  card('c2', 'Strategic allocation', 'A lasting mix from long-run returns, risks and covariances, restored from time to time.', '60:40, put right every April.', 'Changing it with each forecast.'),
  card('c2', 'Tactical allocation', 'A passing shift away from the lasting mix on a view of the market.', '10 points more in bonds before an expected cut in rates.', 'Calling a trade back to the target tactical.'),
  card('c2', 'Insured allocation', 'The part in shares follows the wealth above a floor.', 'Three times the cushion in shares.', 'Looking for a forecast behind it.'),
  card('c2', 'Integrated allocation', 'Market outlook and the investor’s goals, wealth and limits are weighed together, each time anew.', 'Bonds promise more, and the trust has new duties.', 'Taking it for a mix that never moves.'),
  card('c3', 'Drift', 'Weights change by themselves, as the classes earn different returns.', '50% becomes 55.1%.', 'Adding the returns to the weights.'),
  card('c3', 'Trade back to the target', 'Target part × total today − value held today.', '59 − 65 = −6: sell for ₹ 6 lakh.', 'Using the total of last year.'),
  card('c3', 'Band', 'Trade only when a weight leaves a set range.', 'Target 50%, band 45% to 55%.', 'Expecting a move of 5% in prices to reach an edge that is 5 points away.'),
  card('c4', 'Buy and hold', 'No trades. The worth moves in a straight line with the index, and the bills are a natural floor.', '40 + 0.6 × index.', 'Taking the weight of shares to be fixed.'),
  card('c4', 'Constant mix', 'The same part in shares after every move. It sells after a rise and buys after a fall.', '88 × 60% = 52.80: buy for 4.80.', 'Using the total of the start.'),
  card('c5', 'Cushion', 'Total − floor.', '100 − 70 = 30.', 'Taking the money in bills as the floor.'),
  card('c5', 'Constant proportion plan', 'Money in shares = multiple × cushion. It buys after a rise and sells after a fall.', '2 × 18 = 36.', 'Applying the multiple to the total.'),
  card('c5', 'Largest fall that can be borne overnight', '1 ÷ multiple, or cushion ÷ money in shares.', 'Multiple 5: 20%.', 'Dividing the cushion by the total.'),
  card('c5', 'Floor from a promised sum', 'Promised sum, discounted at the risk-free rate.', '₹ 107 lakh in a year at 7%: ₹ 100 lakh.', 'Using the promised sum itself.'),
  card('c6', 'Market that turns', 'Constant mix first, then buy and hold, then constant proportion.', '100, 80, 100: 101.2, 100, 97.', 'Expecting all plans to be back at 100.'),
  card('c6', 'Market with a trend', 'Constant proportion first, then buy and hold, then constant mix. This holds up and down.', '100, 125, 150: 133, 130, 128.8.', 'Taking the constant mix to be safer in a long fall.'),
  card('c7', 'Active investors as a group', 'Before costs they earn the return of the market, after costs less.', 'If some are ahead by 2 points, others are behind.', 'Taking the average of all managers for proof of no skill.'),
  card('c7', 'Core and satellites', 'A large core follows an index at low cost. Small satellites are run actively.', '80% at 0.2%, 20% at 1.5%: 0.46% in all.', 'Letting eight active funds together become a dear index fund.'),
  card('c7', 'Lead that satellites need', 'Costs of the whole ÷ part of the satellites.', '0.46 ÷ 0.2 = 2.3 points.', 'Counting only their own cost.'),
  card('c7', 'Index fund and index', 'The fund lags a little: charges, dealing costs and cash in hand.', 'Index 13.7%, fund 13.4%.', 'Expecting the same return.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The policy of a fund is 60% shares. After a good year they stand at 66%. Officer A sells until 60% is reached. Officer B goes down to 52%, as prices “cannot rise much further”. How should the two trades be named?',
    hints: ['Which part of the trade needs a view on prices?'],
    working: 'From 66% to 60%: back to the policy. From 60% to 52%: away from it, on a view.',
    explanation: 'A has rebalanced. B has rebalanced and added a tactical shift of 8 points. Only these 8 points should be judged as a bet on prices.',
    choices: [
      ['Both have rebalanced, as both sold shares after a rise', 'Went by the direction of the trade.', 'B went past the target.', 'key'],
      ['A has made a tactical shift, B an insured one', 'Mixed up the terms.', 'A follows the policy. B has no floor in mind.'],
      'A has rebalanced. B has also made a tactical shift of 8 points',
      ['B has made a tactical shift of 14 points', 'Measured from the drifted weight.', '6 of the 14 points only undo the drift.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A family holds shares for ₹ 66 lakh and bonds for ₹ 34 lakh. The target is 60% in shares. It wants to sell nothing, as this would cost tax. How much new money must go into bonds?',
    hints: ['The shares stay at ₹ 66 lakh. What total makes them 60%?'],
    working: '66 ÷ 0.6 = 110. New money: 110 − 100 = 10.',
    explanation: '₹ 10 lakh. The bonds then stand at ₹ 44 lakh, which is 40% of ₹ 110 lakh.',
    choices: [
      ['₹ 6 lakh', 'Took the size of a trade between the classes.', 'New money makes the total larger, so more is needed.', 'key'],
      ['₹ 4 lakh', 'Took the rise of the target for bonds from 40 to 44.', 'Bonds of only ₹ 34 lakh are held, and not ₹ 40 lakh.'],
      ['₹ 26 lakh', 'Set the bonds at 60 out of 100.', 'The bonds are to have 40%.'],
      '₹ 10 lakh',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A constant proportion plan starts with ₹ 100, a floor of ₹ 80 and a multiple of 4. Shares fall by 10% and then rise by 10%. The plan trades after each move. What is it worth?',
    hints: ['The cushion moves by 4 × the move of the shares.'],
    working: 'Cushion: 20 × (1 − 0.4) = 12, then 12 × (1 + 0.4) = 16.8. 80 + 16.8 = 96.8.',
    explanation: '₹ 96.80. After the fall, the plan holds only 4 × 12 = 48 in shares. The rise brings 4.80 on them.',
    choices: [
      '₹ 96.80',
      ['₹ 99.20', 'Did not trade.', '80 × 0.9 × 1.1 + 20 = 99.2 is buy and hold.', 'key'],
      ['₹ 99.36', 'Kept 80% in shares.', '92 × 1.08 = 99.36 is a constant mix.'],
      ['₹ 100, as the two moves cancel out', 'Added the two moves.', '0.9 × 1.1 = 0.99, and the plan has traded in between.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A board wants a plan with three features: never below ₹ 80 lakh, more shares when prices have fallen, and more than 60% in shares after a long rise. What do you tell the board?',
    hints: ['Which plan has which feature?'],
    working: 'Floor and more shares after a rise: constant proportion. More shares after a fall: constant mix.',
    explanation: 'No single plan has all three. Buying into a fall and a floor contradict each other: the more is bought on the way down, the sooner the floor breaks.',
    choices: [
      ['A constant mix with 60% in shares has all three', 'Saw only the second feature.', 'It has no floor, and its part in shares never goes above 60%.', 'key'],
      'The second wish does not go with the other two',
      ['A constant proportion plan has all three', 'Saw the first and the third feature.', 'It holds fewer shares after a fall.'],
      ['Buy and hold with ₹ 80 lakh in bills has all three', 'Found the floor and the drift.', 'It never buys after a fall.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A trust pays 1.5% a year for active management of ₹ 1 crore. It could hold 80% in an index fund at 0.2% and 20% with its best manager at 2%. How much does it save each year?',
    hints: ['₹ 1 crore = ₹ 100 lakh. Weight both costs.'],
    working: 'Now: ₹ 1,50,000. Then: 0.2% of ₹ 80 lakh = ₹ 16,000, and 2% of ₹ 20 lakh = ₹ 40,000. ₹ 1,50,000 − ₹ 56,000.',
    explanation: '₹ 94,000 a year. The dearer manager costs little, as only a fifth of the money is there.',
    choices: [
      ['₹ 1,30,000', 'Took the cost of the core for all the money.', 'The satellites cost ₹ 40,000 and the core ₹ 16,000.', 'key'],
      ['Nothing, as the new manager is dearer than the old ones', 'Looked at the highest rate only.', 'The rate counts for ₹ 20 lakh only.'],
      '₹ 94,000',
      ['₹ 40,000', 'Took the average of 0.2% and 2% for all the money.', 'The core is four times as large, so its low rate counts more.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A couple needs ₹ 20 lakh in three years for a house and has ₹ 18 lakh. Safe bonds pay 7% a year. A friend suggests shares. What is the first thing to work out?',
    hints: ['Can the goal be reached without any risk?'],
    working: '18 × 1.07³ = 18 × 1.225 = 22.05.',
    explanation: 'Safe bonds lead to about ₹ 22 lakh. The goal needs no shares. Only the ₹ 2 lakh above it could be put at risk.',
    choices: [
      ['Which index fund has the lowest cost', 'Began with the last step.', 'It is not yet clear that shares are needed at all.', 'key'],
      ['Whether shares will rise in the next three years', 'Asked for a forecast.', 'Nobody can know this, and the goal can be reached without it.'],
      ['How much the friend has earned with shares', 'Took the past of another person for a guide.', 'The friend has other goals.'],
      'Whether safe bonds reach the goal',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a trust finds its mix'),
  cardsLevel(T, 2, 'Cards: mixes, plans and costs'),
  questionLevel(T, 3, 'recognition', 'Which step, which kind?', 10, 0.8, { templateIds: ['V31.which-step-is-this', 'V31.which-kind-of-allocation', 'V31.tf-rebalancing', 'V31.shares-by-floor-and-multiple'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 5, 'guided', 'Goals and drift', 8, 0.7, { templateIds: ['V31.part-in-shares-for-the-goal', 'V31.weight-of-shares-after-a-year', 'V31.trade-back-to-the-target', 'V31.gain-of-a-tactical-shift'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Plans on the move', 10, 0.7, { templateIds: ['V31.constant-mix-over-two-moves', 'V31.trade-after-a-move-by-the-multiple', 'V31.sudden-fall-that-eats-the-cushion', 'V31.three-statements-on-the-plans'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 7, 'medium', 'Active, passive and costs', 10, 0.7, { templateIds: ['V31.return-that-an-active-fund-must-earn', 'V31.lead-that-the-satellites-must-earn', 'V31.what-a-higher-cost-takes-in-years', 'V31.true-of-active-and-passive'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Asset allocation', definition: 'The division of money among classes such as shares, bonds, gold and deposits.' },
  { term: 'Strategic asset allocation', definition: 'A lasting mix based on long-run returns, risks and covariances, and restored from time to time.' },
  { term: 'Tactical asset allocation', definition: 'A passing shift away from the lasting mix because of a view on the markets.' },
  { term: 'Insured asset allocation', definition: 'A rule that ties the part in shares to the wealth above a floor.' },
  { term: 'Integrated asset allocation', definition: 'A mix worked out from the market outlook and the position of the investor together.' },
  { term: 'Dynamic allocation', definition: 'A mix that changes by a rule as prices or wealth change.' },
  { term: 'Rebalancing', definition: 'Trades that bring drifted weights back to the target.' },
  { term: 'Constant mix', definition: 'A plan that restores the same part in shares after every move of prices.' },
  { term: 'Constant proportion plan', definition: 'A plan that holds a multiple of the cushion in shares, where cushion = total − floor.' },
  { term: 'Tracking error', definition: 'The standard deviation of the gap between the return of a fund and that of its index.' },
  { term: 'Core and satellite', definition: 'A large passive part at low cost with small active parts beside it.' },
  { term: 'Turnover of a portfolio', definition: 'The part of the holdings that is replaced within a year.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M8',
    unitTitle: 'Portfolio theory and practice',
    title: 'Asset allocation, active and passive',
    summary: 'The steps from goals to a mix; strategic, tactical, insured and integrated allocation; drift, bands and rebalancing; buy and hold, constant mix and constant proportion over the same runs of prices; and active against passive investing after costs, with a core and satellites.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
