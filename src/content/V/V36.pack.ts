/**
 * V36 Timing, selection, style and portfolio revision: the topic pack. Allocation, selection and interaction effect; market
 * timing and its tests; style analysis; why, when and at what cost a portfolio is revised; formula plans and averaging.
 */
import { effects, effectsOf, wholeReturn, type Sector } from '@/engine/investment/attribution';
import { averaging, buyAndHold, constantRatio, constantRupee, variableRatio } from '@/engine/investment/formulaPlans';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { bentLine, steps } from './V36.drawing';

const T = 'V36';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const s2 = (x: number) => `${x < 0 ? '−' : '+'}${toDecimals(Math.abs(x), 2)}`;
const inr = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;

const concepts: Concept[] = [
  { id: 'c1', title: 'Allocation effect: the weights', oneLiner: '(Own weight − benchmark weight) × (class − whole benchmark).', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Selection and interaction effect', oneLiner: 'Selection: benchmark weight × lead in the class. Interaction: both differences at once.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Market timing and its tests', oneLiner: 'A good timer has more beta in rising than in falling markets.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Style and style drift', oneLiner: 'First ask what the style brought. Only the rest can be skill.', links: ['c1', 'c2'] },
  { id: 'c5', title: 'Revision: reasons, limits, costs', oneLiner: 'A switch pays only if the better return, over its time, exceeds fees, spread and tax.', links: ['c3', 'c7'] },
  { id: 'c6', title: 'Constant rupee value plan', oneLiner: 'The shares are brought back to the same worth: gains are sold, losses are filled up.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'Constant ratio and variable ratio', oneLiner: 'One keeps the part in shares, the other lowers it as prices climb.', links: ['c6', 'c5'] },
  { id: 'c8', title: 'Rupee cost averaging', oneLiner: 'Equal sums buy more units on cheap days. This is arithmetic, not protection.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

export const CLASSES: (Sector & { name: string })[] = [
  { name: 'Large firms', own: 40, got: 14, norm: 50, index: 12 },
  { name: 'Small firms', own: 40, got: 16, norm: 20, index: 18 },
  { name: 'Bonds', own: 20, got: 8, norm: 30, index: 7 },
];
export const WHOLE = wholeReturn(CLASSES);
export const EFFECTS = effects(CLASSES);
const each = CLASSES.map((c) => effectsOf(c, WHOLE.norm));

export const TURNS = [100, 125, 100, 80, 100] as const;
export const RISE = [100, 125, 150] as const;
const START = 200_000;
const ZONES = [{ upTo: 85, part: 70 }, { upTo: 115, part: 50 }, { upTo: Infinity, part: 30 }] as const;
const last = (xs: { total: number }[]) => (xs[xs.length - 1] as { total: number }).total;
const ends = (ps: readonly number[]) => [buyAndHold(ps, START, START / 2), last(constantRupee(ps, START, START / 2)), last(constantRatio(ps, START, 50)), last(variableRatio(ps, START, ZONES))] as const;
export const END_TURNS = ends(TURNS);
export const END_RISE = ends(RISE);
export const SAVED = averaging(5000, [50, 40, 25, 40]);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A manager held 10% in steel shares, the benchmark 20%. Steel made 15% in the benchmark, and the whole benchmark made 11%. The steel shares of the manager made 15% as well. What did this class do to the lead?',
    hints: ['The choice of shares was neutral. What about the weight?'],
    working: 'Allocation: (0.10 − 0.20) × (15 − 11) = −0.4. Selection and interaction: nil.',
    explanation: 'It cost 0.4 points. The manager held too little of a class that beat the whole.',
    choices: [
      ['Nothing, as the manager earned the same 15%', 'Looked at the choice of shares only.', 'Too little money lay in a good class.', 'key'],
      'It cost 0.4 points',
      ['It cost 1.5 points', 'Used the whole return of steel.', 'The money lay in other classes, which made 11% on average.'],
      ['It brought 0.4 points', 'Took a wrong sign.', 'Less weight in a class that does well is a loss against the benchmark.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Prices have climbed for ten years without a longer fall. Four trusts started with half of their money in shares. Which of them is the richest today?',
    hints: ['Which plan has never sold?'],
    working: 'Holding: no sales. Constant ratio: some. Constant rupee: all gains. Variable ratio: even more, as the part shrinks.',
    explanation: 'The trust that never traded. Every formula plan sells on the way up. This is the price for the calm that it brings in other times.',
    choices: [
      ['The one with a variable ratio plan', 'Took the most active plan for the best.', 'It has cut its part in shares step by step while prices rose.'],
      ['The one with a constant rupee plan', 'Counted the gains that were locked in.', 'These gains have lain in the bank since then.', 'key'],
      ['The one with a constant ratio plan', 'Took the middle way.', 'It is ahead of the other two plans, but it has sold after each rise.'],
      'The one that never traded',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The fund beat its benchmark. Who has earned the praise?**',
      'A manager makes two kinds of decisions: how much to put into each class, and what to buy within a class. **Attribution** splits the lead between them. For each class:',
      '',
      '- **Allocation effect** = (own weight − benchmark weight) × (benchmark return of the class − return of the whole benchmark).',
      '- **Selection effect** = benchmark weight × (own return − benchmark return of the class).',
      '- **Interaction effect** = (own weight − benchmark weight) × (own return − benchmark return of the class).',
      '',
      'All effects of all classes add up to the lead. This is your test.',
      '**Watch the method.** Some writers leave the whole benchmark out of the allocation effect. The sum over all classes stays the same, the figure of a single class does not. Others add interaction to selection by using the own weight there. Say which way you go.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a lead taken apart',
    md: [
      `**Benchmark:** 0.50 × 12 + 0.20 × 18 + 0.30 × 7 = ${toDecimals(WHOLE.norm, 2)}%. **Own:** 0.40 × 14 + 0.40 × 16 + 0.20 × 8 = ${toDecimals(WHOLE.own, 2)}%. The lead is ${s2(WHOLE.own - WHOLE.norm)} points.`,
      '',
      ...CLASSES.map((c, i) => { const e = each[i] as (typeof each)[number]; return `**${c.name}:** allocation ${s2(e.allocation)}, selection ${s2(e.selection)}, interaction ${s2(e.interaction)}.`; }),
      `**Together:** ${s2(EFFECTS.allocation)} ${s2(EFFECTS.selection)} ${s2(EFFECTS.interaction)} = ${s2(WHOLE.own - WHOLE.norm)}.`.replace(' +0.90 −0.70', ' + 0.90 − 0.70'),
      '**Verdict:** most of the lead came from holding many small firms in a good year for them. Picking worked for large firms and bonds, but not for small firms, and there it was done with double the weight.',
    ].join('\n'),
    table: {
      caption: 'One year',
      head: ['Class', 'Own weight', 'Own return', 'Benchmark weight', 'Benchmark return'],
      rows: CLASSES.map((c) => [c.name, `${c.own}%`, `${c.got}%`, `${c.norm}%`, `${c.index}%`]),
    },
  },
  { type: 'diagram', svg: steps(WHOLE.norm, [['Allocation', EFFECTS.allocation], ['Selection', EFFECTS.selection], ['Interaction', EFFECTS.interaction]], 10), alt: 'Steps from the benchmark return of 11.70% to the own return of 13.60%: allocation adds 1.70 points, selection adds 0.90 points, interaction takes 0.70 points.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Timing: moving in and out of the market**',
      'Gain from timing in one year = (beta held − usual beta) × (market − risk-free rate). Over many years two tests look for a **bend** in the line of the fund:',
      '- **Treynor and Mazuy** add the square of the market’s extra return. A plus sign before it means more beta in strong markets.',
      '- **Henriksson and Merton** give the fund a second beta that works only when the market beats bills.',
      'Few funds pass. Hits in good and in bad months must be counted apart, since good months are more frequent.',
      '',
      '**Style: what kind of shares?**',
      '- **From holdings:** sort what is held today by size (large, middle, small) and by price (value, blend, growth).',
      '- **From returns:** find the mix of indices that has moved most like the fund. No list of holdings is needed.',
      '- **Style drift:** the fund slowly leaves the field for which the holder has bought it.',
      'Lead over the index of all shares = part of the style + part of the choice of shares.',
      '',
      '**Revision: reasons and limits**',
      '- **Reasons:** new goals or needs, weights that have moved away, new facts on a firm, a better share, a changed tax or rule.',
      '- **Limits:** fees, spread, tax on gains, the push of large orders on the price, rules and deeds, and the holder’s own feelings, such as keeping losers “until I am even”.',
      '- **Test:** better return × time for which it lasts > all costs of the switch.',
      'Bringing weights back without a forecast is called passive revision. It is treated in “Asset allocation, active and passive”. The constant ratio plan below is the constant mix of that topic. A plan with a floor, constant proportion, is found only there.',
    ].join('\n'),
  },
  { type: 'diagram', svg: bentLine(0.4, 1.1), alt: 'Extra return of a fund against the extra return of the market. The line of a good timer has a slope of 0.4 while the market falls and of 1.1 while it rises. A dashed line goes on with a slope of 0.4.' },
  {
    type: 'example',
    title: 'Worked example: four ways through two markets',
    md: [
      `Each saver starts with ${inr(START)}, half in a fund and half in a bank without interest. Prices first **swing**: 100, 125, 100, 80, 100. Then a new start with a **steady rise**: 100, 125, 150.`,
      '',
      '**Constant rupee value, swing:** the units go back to ₹ 1,00,000 each time. Gains and losses: +25,000, −20,000, −20,000, +25,000. End: ₹ 2,10,000.',
      '**Constant ratio of 50%, swing:** the total grows by 1.125 × 0.90 × 0.90 × 1.125 = 1.0252. End: ₹ 2,05,031.',
      '**Variable ratio, swing:** 50% in the fund, but 30% above a price of 115 and 70% up to 85. At 125 only ₹ 67,500 stay in the fund, at 80 it is filled up to ₹ 1,33,245.',
      '**Lesson:** plans live on turns. In a steady rise each of them stays behind the saver who did nothing, and the variable ratio most of all.',
      '',
      `**Rupee cost averaging:** ₹ 5,000 each at 50, 40, 25 and 40 buy 100 + 125 + 200 + 125 = 550 units. A unit costs 20,000 ÷ 550 = **₹ ${toDecimals(SAVED.cost, 2)}**, while the average price was ₹ ${toDecimals(SAVED.plain, 2)}. If the price then falls to 30, there is still a loss.`,
    ].join('\n'),
    table: {
      caption: 'Worth at the end (₹)',
      head: ['Plan', 'After the swing', 'After the rise'],
      rows: ['Holding, no trades', 'Constant rupee value', 'Constant ratio', 'Variable ratio'].map((n, i) => [n, inr(END_TURNS[i] as number).replace('₹ ', ''), inr(END_RISE[i] as number).replace('₹ ', '')]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why bother with a plan that makes no forecast?**',
      'Because the greatest losses of savers do not come from bad funds. They come from buying in high spirits and selling in fear. A formula decides beforehand, on a calm day. Then it only has to be followed.',
      '',
      'A formula is no magic, though. It has a view of the world built in: **that prices turn**. If a market climbs for ten years, the plan stands aside. If a firm goes to ruin, the plan buys it all the way down. So use plans for broad funds, choose the size of a move that starts a trade, and count fees and tax before you admire the result.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Allocation effect', '(Own weight − benchmark weight) × (benchmark return of the class − whole benchmark).', '(0.40 − 0.20) × (18 − 11.7) = +1.26.', 'Using the own return of the class.'),
  card('c1', 'Less weight can be right', 'Too little of a class that lags the whole gives a plus.', '(0.20 − 0.30) × (7 − 11.7) = +0.47.', 'Reading a smaller weight as a loss.'),
  card('c2', 'Selection effect', 'Benchmark weight × (own return − benchmark return of the class).', '0.50 × (14 − 12) = +1.00.', 'Using the own weight and showing interaction as well.'),
  card('c2', 'Interaction effect', 'Difference in weight × difference in return.', '0.20 × (16 − 18) = −0.40.', 'Leaving it out, so that the sum does not match the lead.'),
  card('c2', 'Test of an attribution', 'All effects of all classes add up to the lead.', '1.70 + 0.90 − 0.70 = 1.90.', 'Not checking.'),
  card('c3', 'Gain from timing', '(Beta held − usual beta) × (market − risk-free rate).', '(1.3 − 1.0) × 14 = 4.2 points.', 'Using the whole return of the market.'),
  card('c3', 'Treynor and Mazuy', 'Extra return = a + b × X + c × X². A clear plus for c speaks for timing.', 'The line bends upwards.', 'Reading a as pure skill in timing.'),
  card('c3', 'Henriksson and Merton', 'A second beta counts only when the market beats bills.', '0.4 in falling, 1.1 in rising markets.', 'Letting it count in a falling market.'),
  card('c3', 'Score of forecasts', 'Part of good months foreseen + part of bad months foreseen − 1.', '80% + 60% − 100% = 40%.', 'Counting all hits together.'),
  card('c4', 'Style analysis from returns', 'The mix of indices that has moved most like the fund.', '55% small, 45% large firms.', 'Trusting the name of the fund.'),
  card('c4', 'Lead after the style', 'Return of the fund − return of its style mix.', '12.6 − 10.85 = 1.75 points.', 'Comparing with the index of all shares.'),
  card('c4', 'Active share', 'Half of the sum of all differences in weight.', '(8 + 7 + 8 + 8 + 1) ÷ 2 = 16%.', 'Forgetting to halve.'),
  card('c5', 'When a switch pays', 'Better return × time > fees, spread and tax.', '1 point × 5 years against costs of 2.', 'Comparing the returns only.'),
  card('c5', 'Reasons to revise', 'New goals, weights that moved, new facts, better shares, new rules or taxes.', 'A school needs its money two years earlier.', 'Revising because the news is loud.'),
  card('c5', 'Limits of revision', 'Fees, spread, tax, push on the price, rules, own feelings.', '“I sell when I am even again.”', 'Taking the price once paid as a yardstick.'),
  card('c6', 'Constant rupee value', 'Trade = fixed worth − worth now.', '₹ 1,00,000 have grown to 1,25,000: sell 25,000.', 'Keeping the number of units fixed.'),
  card('c6', 'Weak side of the plan', 'In a long rise it stays behind, in a long fall it uses up the safe money.', 'After 25% and 20% up: 2,45,000 against 2,50,000.', 'Thinking that it always wins.'),
  card('c7', 'Constant ratio', 'Shares are always the same part of the whole. Another name is constant mix.', 'Up 25%: 50% of 2,25,000 = 1,12,500 stay.', 'Mixing it up with a constant sum.'),
  card('c7', 'Variable ratio', 'The part in shares falls as prices climb above a middle level.', '30% above 115, 70% up to 85.', 'Leaving the middle level as it is for decades.'),
  card('c8', 'Rupee cost averaging', 'Average cost = all money ÷ all units. It lies below the average price if prices differ.', '20,000 ÷ 550 = ₹ 36.36 against 38.75.', 'Taking this for a gain.'),
  card('c8', 'Target worth plan', 'Payment = target of the month − worth of the units.', '44,000 − 35,659 = 8,341.', 'Paying the same step each month.'),
  card('c8', 'One sum or many parts?', 'Who already has the money loses the return of the waiting time if prices rise.', '₹ 12 lakh over twelve months.', 'Saying that averaging always wins.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In the shares of small firms a fund held 30%, the benchmark 10%. The benchmark made 14% there, the fund 10%. A report that folds interaction into selection shows −1.2 points as the selection effect of this class. What would a report show that keeps the two apart?',
    hints: ['Selection uses the benchmark weight then.'],
    working: 'Selection: 0.10 × (10 − 14) = −0.4. Interaction: (0.30 − 0.10) × (10 − 14) = −0.8.',
    explanation: 'Selection −0.4 and interaction −0.8. The choice was poor, and it did the more harm because of the large weight.',
    choices: [
      ['Selection −1.2 and interaction −0.8', 'Counted interaction twice.', 'The −1.2 hold it already.', 'key'],
      'Selection −0.4 and interaction −0.8',
      ['Selection −0.8 and interaction −0.4', 'Mixed the two up.', 'The benchmark weight of 10% belongs to selection.'],
      ['Selection −4.0 and interaction +2.8', 'Left the weight out of selection.', 'Only a tenth of the benchmark lies in this class.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'In the last 60 months shares beat bills in 40. An adviser foretold “shares” in every single month. The advertisement says: “Two forecasts out of three were right.” What is this record worth?',
    hints: ['How many of the 20 bad months were foreseen?'],
    working: 'Good months: 40 ÷ 40 = 100%. Bad months: 0 ÷ 20 = 0%. Score: 100 + 0 − 100 = 0.',
    explanation: 'Nothing. Somebody who says the same thing each month makes no forecast. The score is nil.',
    choices: [
      ['It shows skill, as two of three is more than half', 'Compared with a coin.', 'Good months are twice as frequent as bad ones. The right yardstick is a blind “good”.', 'key'],
      ['It shows perfect skill, as all good months were foreseen', 'Looked at the good months only.', 'None of the bad months was foreseen.'],
      ['It shows bad skill, as 20 forecasts were wrong', 'Took misses for negative skill.', 'The score is nil and not below it.'],
      'It is worth nothing: the score is nil',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Pallavi holds shares worth ₹ 4,00,000. Another share should bring 2 points more a year for the next three years. The switch costs ₹ 4,000 in fees and ₹ 22,000 in tax now. Should Pallavi switch, if interest on these sums is left out?',
    hints: ['Better return × time, in rupees.'],
    working: '4,00,000 × 2% × 3 = ₹ 24,000. Costs: 4,000 + 22,000 = ₹ 26,000.',
    explanation: 'No. The gain of ₹ 24,000 does not even cover the costs of ₹ 26,000, and it is only a forecast.',
    choices: [
      ['Yes, as 2 points a year are a clear gain', 'Left the costs out.', 'They eat up more than three years of the better return.', 'key'],
      'No: ₹ 24,000 more stand against costs of ₹ 26,000',
      ['Yes: ₹ 24,000 more stand against fees of ₹ 4,000', 'Left the tax out.', 'It is due because of the sale.'],
      ['No: ₹ 8,000 more stand against costs of ₹ 26,000', 'Counted one year only.', 'The verdict is right, but the better return lasts three years.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A saver keeps ₹ 1,00,000 in a fund by a constant rupee plan and has ₹ 60,000 in the bank. The price falls by 20%, then again by 20%, then again by 20%. The saver trades after each fall. What happens at the third trade?',
    hints: ['What does each fall take from the bank?'],
    working: 'Each fall lowers ₹ 1,00,000 to 80,000, so ₹ 20,000 are needed each time. 60,000 − 3 × 20,000 = 0.',
    explanation: 'The last money in the bank is used up. For a fourth fall nothing is left, and the plan breaks down just when units are cheapest.',
    choices: [
      ['Nothing: after two trades the plan has reached its fixed worth for good', 'Took the fixed worth for a guarantee.', 'It has to be restored after each move.'],
      ['Money comes back into the bank, since units have been bought at low prices', 'Expected a turn.', 'Money comes back only after a rise.'],
      'The last of the bank money goes into the fund',
      ['Only ₹ 12,800 are needed, as the falls get smaller', 'Let the holding shrink.', 'It was filled up to ₹ 1,00,000 before each fall.', 'key'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Over a year Imtiaz paid ₹ 6,000 a month into a fund. The average cost of a unit is ₹ 48, the average price of the twelve days was ₹ 50, and the price today is ₹ 45. Imtiaz says: “I have gained ₹ 2 a unit by averaging.” What is right?',
    hints: ['Which price does a buyer of the units pay today?'],
    working: 'Cost 48, price 45: a loss of ₹ 3 a unit, or 6.25% of the cost.',
    explanation: 'Imtiaz has lost ₹ 3 a unit. The average price of the past is nobody’s money. It shows only that a fixed number of units each month would have cost more.',
    choices: [
      ['The gain is ₹ 2 a unit, as cost lies below the average price', 'Took a comparison for a gain.', 'Units can be sold only at the price of today.', 'key'],
      ['The loss is ₹ 5 a unit, from 50 to 45', 'Measured from the average price.', 'Imtiaz paid ₹ 48 a unit and not ₹ 50.'],
      'There is a loss of ₹ 3 a unit',
      ['There is neither gain nor loss before a sale', 'Took bookkeeping for wealth.', 'The units are worth less than they cost, sold or not.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: where a lead comes from, and when to act'),
  cardsLevel(T, 2, 'Cards: effects, tests, styles, plans'),
  questionLevel(T, 3, 'recognition', 'Terms, styles and plans', 10, 0.8, { templateIds: ['V36.match-terms-of-attribution-and-revision', 'V36.which-plan-is-this', 'V36.true-of-style', 'V36.true-of-revision'] }),
  questionLevel(T, 4, 'practice', 'First sums on effects and plans', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Taking a lead apart', 8, 0.7, { templateIds: ['V36.allocation-effect-of-the-whole-portfolio', 'V36.interaction-left-over-from-a-lead', 'V36.lead-that-is-left-after-the-style', 'V36.part-that-differs-from-the-index'], handwrittenIds: hwIds(T, 1) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Timing, style and switches', 10, 0.7, { templateIds: ['V36.return-of-a-manager-with-two-betas', 'V36.rupees-that-perfect-timing-would-add', 'V36.three-statements-on-market-timing', 'V36.lead-that-is-left-after-the-style', 'V36.months-until-a-switch-pays'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Formula plans and averaging', 10, 0.7, { templateIds: ['V36.sale-by-fixed-sum-and-by-fixed-part', 'V36.trade-under-a-variable-ratio-plan', 'V36.sum-that-lowers-the-average-cost', 'V36.tf-formula-plans', 'V36.months-until-a-switch-pays'] }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Performance attribution', definition: 'Splitting the lead of a portfolio over its benchmark into the decisions that caused it.' },
  { term: 'Allocation effect', definition: 'The part of a lead that comes from holding other weights than the benchmark.' },
  { term: 'Selection effect', definition: 'The part of a lead that comes from holding other securities within a class than the benchmark.' },
  { term: 'Interaction effect', definition: 'The part of a lead that comes from a different weight and a different choice in the same class.' },
  { term: 'Market timing', definition: 'Changing beta or the part in cash because of a forecast for the whole market.' },
  { term: 'Style analysis', definition: 'Finding out which kind of shares a fund holds, from its list of holdings or from its past returns.' },
  { term: 'Style drift', definition: 'The slow move of a fund away from the kind of shares for which it was bought.' },
  { term: 'Active share', definition: 'Half of the sum of all differences between the weights of a portfolio and those of its index.' },
  { term: 'Portfolio revision', definition: 'Buying and selling to bring a portfolio in line with new goals, new facts or its planned weights.' },
  { term: 'Formula plan', definition: 'A rule fixed beforehand that says at which prices or dates shares are bought and sold.' },
  { term: 'Constant rupee value plan', definition: 'A formula plan that brings the shares back to the same worth in rupees.' },
  { term: 'Variable ratio plan', definition: 'A formula plan in which the part in shares falls as prices rise above a middle level, and grows as they fall below it.' },
  { term: 'Rupee cost averaging', definition: 'Buying units for the same sum at regular dates, whatever their price is.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M10',
    unitTitle: 'Portfolio performance evaluation and revision',
    title: 'Timing, selection, style and portfolio revision',
    summary: 'Allocation, selection and interaction effect; market timing and the tests of Treynor and Mazuy and of Henriksson and Merton; style analysis, style drift and active share; reasons, limits and costs of portfolio revision; and formula plans with a run of figures: constant rupee value, constant ratio, variable ratio, rupee cost averaging.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
