/**
 * V26 Judging a mutual fund: the topic pack. Growth between two days and rolling periods, the right benchmark, falls and
 * risk, lag and tracking error, costs, how securities are valued, and what manager and holder each look for.
 */
import { expectedLag, fairValue, largestFall, rolling, yearlyGrowth } from '@/engine/investment/schemes';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { lagPicture, twoWays } from './V26.drawing';

const T = 'V26';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Point to point and rolling returns', oneLiner: 'Two days can flatter a scheme. Many periods show what a holder could expect.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The right benchmark', oneLiner: 'The same market, the same days, and dividends included.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Risk and falls', oneLiner: 'A holder must be able to bear the worst fall, or the growth on paper is lost.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'Lag and tracking error', oneLiner: 'One tells how far a fund falls behind its index, the other how much this gap jumps about.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Expenses and turnover', oneLiner: 'Costs are certain, returns are not. Trading costs more than the expense ratio shows.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'How securities are valued', oneLiner: 'A fresh market price first; without one, a fair value found with care.', links: ['c7'] },
  { id: 'c7', title: 'Manager and holder', oneLiner: 'The company earns by size and the holder by return. Good rules bring the two together.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

export const A = [20, 22.4, 25, 28, 31.4, 35.2] as const;
export const B = [20, 28, 21, 26, 39, 35.2] as const;
export const INDEX = [100, 111, 122, 136, 151, 168] as const;
export const POINT = [yearlyGrowth(A[0], A[5], 5), yearlyGrowth(INDEX[0], INDEX[5], 5)] as const;
export const ROLL_A = rolling(A, 3);
export const ROLL_B = rolling(B, 3);
export const ROLL_INDEX = rolling(INDEX, 3);
export const FALLS = [largestFall(A), largestFall(B)] as const;
const p2 = (x: number | undefined) => `${toDecimals(x ?? 0, 2)}%`;

export const FAIR = fairValue(64, 8, 22);
export const BOND = (500 * (98.4 + 98.8)) / 200;
export const WORTHS = [5 * 240, 4 * 95, 3 * FAIR, BOND] as const;
export const ALL = WORTHS.reduce((a, b) => a + b, 0);
const lakh = (x: number) => (Math.round(x * 100) / 100).toLocaleString('en-IN');

export const LAG_CASH = expectedLag(14, 0, 2, 6);
const SLICES = [['Expenses', 0.3], ['Idle cash', LAG_CASH], ['Dealing', 0.08]] as const;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A scheme shows 18% a year for the last three years. The period starts on the lowest day of a slump. For all periods of three years in the last ten, the average is 11% and the lowest is 2%. What should a saver expect who wants to stay for three years?',
    hints: ['Can the saver choose to buy on the lowest day of a slump?'],
    working: 'The 18% belong to one lucky starting day. The rolling periods run from 2% upwards, with 11% on average.',
    explanation: 'Something around 11%, and perhaps as little as 2%. Even this is the past, and no promise.',
    choices: [
      ['18%, as it is the latest figure', 'Trusted a single period.', 'It starts on the best possible day, which nobody knows in advance.', 'key'],
      ['Between 11% and 18%', 'Took the average for the lowest value.', 'Many of the periods lay below the average of 11%.'],
      ['At least 11%', 'Took the average for a promise.', 'Many of the periods brought less, one of them only 2%.'],
      'A figure around 11%, with 2% as a real possibility',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Two funds follow the same index, which made 12.0%. Fund M made 11.6% and has a tracking error of 0.05%. Fund N made 11.7% and has a tracking error of 0.90%. Which statement is right?',
    hints: ['Average gap and scatter of the gap are two things.'],
    working: 'Lag of M: 0.4 points. Lag of N: 0.3 points. Scatter: 0.05% against 0.90%.',
    explanation: 'M lags a little more, but steadily, as costs do. N may have been lucky this year. Its returns drift from the index in both directions.',
    choices: [
      ['N follows the index more closely, as its lag is smaller', 'Judged closeness by the lag of one year.', 'Closeness is measured by the scatter, and here N is far behind.', 'key'],
      'M follows the index more closely, although it lagged by more',
      ['M must have the higher expense ratio by 0.1 points', 'Explained the whole gap by expenses.', 'The lag of N may rest on luck. The expense ratios are not given.'],
      ['Both follow the index equally well, as both lag by less than half a point', 'Looked at the lag only.', 'The tracking errors differ by the factor 18.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Is this fund any good?**',
      'An advertisement gives one figure. A careful judge asks five questions.',
      '',
      '**1. Over which days?** The return from **point to point** compares two days. Whoever picks the days picks the result. **Rolling returns** take every period of, say, three years that fits into the record. They show the average, the worst case, and how often the scheme was ahead.',
      '**2. Against what?** Against an index of the **same kind of shares**, over the **same days**, **with dividends**. In India schemes are measured against the **total return index**, and returns over more than a year are shown as compound yearly rates.',
      '**3. At what risk?** Look at the standard deviation, at beta, and at the **largest fall from a peak**. After a fall of 40% a rise of 67% is needed to be even.',
      '**4. At what cost?** The expense ratio, and the cost of trading behind the **portfolio turnover**.',
      '**5. Will it last?** The same manager, the same style, and a size that fits the market.',
      '',
      'Ratios that join return and risk in one number are the matter of the topic “Measures of portfolio performance”.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two schemes with the same growth',
    md: [
      'Schemes A and B both went from ₹ 20 to ₹ 35.20 in five years. Their benchmark, with dividends, went from 100 to 168.',
      '',
      `**From point to point:** (35.20 ÷ 20)^(1/5) − 1 = **${p2(POINT[0])} a year** for both. The index made ${p2(POINT[1])}. On this figure the two are equal.`,
      `**Rolling periods of three years, A:** ${ROLL_A.map(p2).join(', ')}. Every holder did about equally well.`,
      `**Rolling periods, B:** ${ROLL_B.map(p2).join(', ')}. The result hung on the year of purchase. The index made ${ROLL_INDEX.map(p2).join(', ')}, so B was behind it in the first period.`,
      `**Largest fall:** at the ends of the years, A never fell. B went from 28 to 21, a fall of **${toDecimals(FALLS[1], 0)}%**.`,
      '**Verdict:** both beat the index by about a point. A did so in every period, and B needed luck. For a holder who may have to leave at any time, A is better.',
    ].join('\n'),
    table: {
      caption: 'NAV and total return index at the end of each year',
      head: ['Year', 'Scheme A (₹)', 'Scheme B (₹)', 'Index'],
      rows: A.map((a, i) => [String(i), toDecimals(a, 2), toDecimals(B[i] as number, 2), String(INDEX[i])]),
    },
  },
  { type: 'diagram', svg: twoWays(A, B), alt: 'NAV of two schemes over five years. Both start at ₹ 20 and end at ₹ 35.20. Scheme A rises evenly. Scheme B jumps to 28, drops to 21, climbs to 39 and falls back to the same end.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Funds that follow an index**',
      '- **Tracking difference** = return of the fund − return of its total return index. It shows what the holder has lost to costs.',
      '- **Tracking error** = yearly standard deviation of the short-term differences. Monthly figure × √12. It shows how reliably the fund follows.',
      '- **Idle cash** costs: its part × (index − rate on cash). In a falling market it helps.',
      '- An active scheme with a tiny tracking error is an index fund at a high price.',
      '',
      '**What is each security worth?** (SEBI, in force from 1 April 2026)',
      '- **Traded share:** last closing price on the principal exchange. If it was not traded there today, another exchange. If nowhere, the last price of an earlier day, as long as it is **not more than 30 calendar days** old.',
      '- **No trade for 30 calendar days, or thinly traded:** a fair value found in good faith: **(net worth per share + earnings per share × a quarter of the industry’s P/E) ÷ 2, less 10%**. Net worth is taken without the revaluation reserve and after losses carried forward. Older sums speak of 60 days.',
      '- **Bonds and money market papers:** the average of the prices given by valuation agencies, and not cost plus interest.',
      '',
      '**Two views of one fund**',
      '- **The company** earns a part of net assets. It gains by size, new schemes and short-term ranks. Its costs hardly fall when assets shrink, so its profit swings more than the fund.',
      '- **The holder** earns the return after costs, and asks for a scheme that fits goal, time and nerves.',
    ].join('\n'),
  },
  { type: 'diagram', svg: lagPicture(SLICES, 14), alt: 'From the return of the index to that of the holder. The index with dividends made 14.00%. Expenses take 0.30 points, idle cash 0.16 points and dealing 0.08 points. The holder of the fund is left with 13.46%.' },
  {
    type: 'example',
    title: 'Worked example: four holdings on one evening',
    md: [
      'A scheme has to value four holdings for its NAV. The table shows what is known.',
      '',
      `**X:** traded today, so 5 × 240 = ₹ ${lakh(WORTHS[0])} lakh.`,
      `**Y:** the last trade was 12 days ago. The price may still be used: 4 × 95 = ₹ ${lakh(WORTHS[1])} lakh.`,
      `**Z:** no trade for 48 days, so the last price of ₹ 80 is too old. Earnings at a quarter of the P/E: 8 × 22 × 25% = ₹ 44. Average with the net worth: (64 + 44) ÷ 2 = ₹ 54, less 10% = **₹ ${toDecimals(FAIR, 2)}**. For 3 lakh shares: ₹ ${lakh(WORTHS[2])} lakh.`,
      `**Bonds:** average of both agencies ₹ 98.60: 500 × 98.60 ÷ 100 = ₹ ${lakh(WORTHS[3])} lakh. Interest due is added apart.`,
      `**Together: ₹ ${lakh(ALL)} lakh.** With the old price for Z the NAV would be too high, and leavers would be paid at the cost of those who stay.`,
    ].join('\n'),
    table: {
      caption: 'What is known in the evening',
      head: ['Holding', 'Size (lakh)', 'Last price (₹)', 'Last trade', 'Further facts'],
      rows: [
        ['Share X', '5', '240', 'today', '—'],
        ['Share Y', '4', '95', '12 days ago', '—'],
        ['Share Z', '3', '80', '48 days ago', 'net worth ₹ 64 and earnings ₹ 8 a share; P/E of the industry 22'],
        ['Bonds', 'face value ₹ 500 lakh', '—', '—', 'agencies: ₹ 98.40 and ₹ 98.80 for each ₹ 100'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do winners of one year so often disappoint?**',
      'Take a hundred managers without any skill. By chance alone, some of them will be ahead three years in a row. They get the headlines, the prizes and the new money. In the fourth year chance deals the cards again.',
      '',
      'So a record has to be long, and the lead has to show in many periods. It also helps to know **where** the lead came from: from good shares, from more market risk, or from a style that was in fashion. How to take a lead apart is shown in “Timing, selection, style and portfolio revision”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Point-to-point return', '(NAV at the end ÷ NAV at the start)^(1 ÷ years) − 1.', '(35.20 ÷ 20)^(1/5) − 1 = 11.97%.', 'Dividing the whole gain by the years.'),
  card('c1', 'Rolling returns', 'Growth of every period of the same length, each starting a little later.', 'Six yearly NAVs give three periods of three years.', 'Counting six periods.'),
  card('c1', 'Part of periods ahead', 'Periods in which the scheme beat its benchmark ÷ all periods.', 'Ahead in 4 of 5: 80%.', 'Dividing by the number of years.'),
  card('c2', 'Total return index', 'Index with the dividends of its shares invested again. It is the yardstick for schemes in India.', 'Level +8%, dividends 1.4%: about 9.4%.', 'Comparing with the price index.'),
  card('c2', 'Fair comparison', 'The same category, the same days, the same kind of return.', 'Smaller companies against an index of smaller companies.', 'Comparing a bond fund with an equity index.'),
  card('c2', 'Survivorship bias', 'Lists that leave out closed and merged schemes look too good.', 'Three weak funds merged away last year.', 'Taking the average of today’s funds for that of all funds.'),
  card('c3', 'Largest fall', '(Peak − lowest later NAV) ÷ peak.', '(28 − 21) ÷ 28 = 25%.', 'Using a low that came before the peak.'),
  card('c3', 'Rise needed after a fall', '1 ÷ (1 − fall) − 1.', 'After −20%: +25%. After −50%: +100%.', 'Expecting the same per cent to be enough.'),
  card('c3', 'Beta of a scheme in good years', 'With a beta above 1 it should beat its benchmark in a strong market, skill or no skill.', 'Beta 1.3 in a year of +20%.', 'Praising the manager for market risk.'),
  card('c4', 'Tracking difference', 'Return of the fund − return of its total return index.', '13.46 − 14.00 = −0.54 points.', 'Explaining all of it by the expense ratio.'),
  card('c4', 'Tracking error', 'Yearly standard deviation of the differences between fund and index.', '0.10% a month × √12 = 0.35%.', 'Multiplying the monthly figure by 12.'),
  card('c4', 'Cost of idle cash', 'Cash part × (index return − rate on cash).', '2% × (14 − 6) = 0.16 points.', 'Letting the cash earn nothing.'),
  card('c5', 'Portfolio turnover', 'Smaller of purchases and sales ÷ average net assets.', '240 ÷ 200 = 1.2 times.', 'Adding purchases and sales.'),
  card('c5', 'Cost behind the turnover', '2 × turnover × cost of one deal.', '2 × 1.5 × 0.3% = 0.9% a year.', 'Counting only the purchase.'),
  card('c6', 'Price for a traded share', 'Closing price on the principal exchange; else another exchange; else an earlier price up to 30 calendar days old.', 'Last trade 12 days ago: usable.', 'Picking the exchange with the better price.'),
  card('c6', 'Share without trades', '(Net worth per share + EPS × ¼ of the industry P/E) ÷ 2 × 0.9.', '(64 + 44) ÷ 2 × 0.9 = ₹ 48.60.', 'Taking the full P/E, or leaving out the 10%.'),
  card('c6', 'Bonds in the NAV', 'Average of the prices given by valuation agencies, and interest due on top.', '98.40 and 98.80: 98.60.', 'Cost plus interest, as in older sums.'),
  card('c6', 'Too high a value', 'Leavers are overpaid, and those who stay bear it.', 'An old price for a share that nobody wants.', 'Thinking that a careful value harms everyone.'),
  card('c7', 'How the company earns', 'Fee as a part of net assets, against costs that are mostly fixed.', 'Assets −16%, profit −47%.', 'Expecting profit to fall like the assets.'),
  card('c7', 'How the holder judges', 'Return after costs, over many periods, against the benchmark, at a risk that can be borne.', 'P: 13% with a fall of 18% at most.', 'Choosing by the return of last year.'),
  card('c7', 'Size of a fund', 'A larger fund spreads fixed costs, but it moves prices and runs out of good small shares.', 'Closing a fund of small firms to new money.', 'Taking size for quality.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A leaflet says: “Our dividend shares fund earned 11.2% last year. The index rose by 9.8%. We won.” The shares of this index paid dividends of 2.1% on average, and the fund has a beta of about 1. What is the fair verdict?',
    hints: ['Has the fund received dividends? Does the figure for the index hold any?'],
    working: 'Index with dividends: about 9.8 + 2.1 = 11.9%. 11.2 − 11.9 = −0.7 points.',
    explanation: 'The fund was about 0.7 points behind. The leaflet sets a return with dividends against an index without them.',
    choices: [
      ['The fund won by 1.4 points', 'Accepted the price index.', 'The fund keeps the dividends of its shares. The rise of the index leaves them out.', 'key'],
      'The fund was behind by about 0.7 points',
      ['The fund won by 3.5 points, as it also paid dividends', 'Added the dividends to the fund.', 'Its 11.2% already hold them.'],
      ['Nothing can be said without the risk of the fund', 'Asked for a figure that is given.', 'With a beta of about 1 the two can be compared directly.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A fund lost 30% in the first year and gained 40% in the second. Its holder is pleased: “Ten per cent up in two years.” What is right?',
    hints: ['Follow ₹ 100 through both years.'],
    working: '100 × 0.70 × 1.40 = 98.',
    explanation: 'The holder is still 2% down. The rise was earned on 70, the loss on 100. To be even, 42.9% were needed.',
    choices: [
      ['The gain is 10%, or 5% a year', 'Added the two rates.', 'They are reckoned on different sums.', 'key'],
      ['The gain is 12%, as 40% of 30 are 12', 'Mixed up the bases.', 'The 40% are earned on the 70 that were left.'],
      'The holder is still 2% down',
      ['The holder is even, as the rise was larger than the fall', 'Compared the two rates only.', 'After a fall of 30% a rise of 42.9% is needed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Fund R has an expense ratio of 0.9% and replaces its portfolio 3 times a year. Fund S has an expense ratio of 1.4% and replaces it 0.5 times. Each purchase and each sale costs 0.2%, which the expense ratios do not include. Which fund is cheaper to hold?',
    hints: ['Each replacement means a sale and a purchase.'],
    working: 'R: 0.9 + 2 × 3 × 0.2 = 2.1%. S: 1.4 + 2 × 0.5 × 0.2 = 1.6%.',
    explanation: 'S, by half a point a year. A low expense ratio can hide a costly way of trading.',
    choices: [
      'S, at 1.6% against 2.1%',
      ['R, at 0.9% against 1.4%', 'Compared the expense ratios only.', 'The holders pay for the trading as well.', 'key'],
      ['Both cost the same, at 1.5%', 'Counted one deal for each replacement.', 'A sale and a purchase are needed: R costs 0.9 + 1.2, S 1.4 + 0.2.'],
      ['R, as active trading brings higher returns', 'Took trading for a gain.', 'The question asks for the costs, and these are certain.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A share held by a scheme was last traded 41 days ago at ₹ 70. Its net worth is ₹ 50 a share. The company made a loss of ₹ 6 a share, and its industry trades at 20 times earnings. At which value does the share enter the NAV?',
    hints: ['Is the last price still fresh enough? What happens to a loss in the rule?'],
    working: 'Earnings count as nil. (50 + 0) ÷ 2 = 25. Less 10%: 22.50.',
    explanation: '₹ 22.50. The price is older than 30 calendar days. A loss counts as earnings of nil, so half of the net worth is left, less 10%.',
    choices: [
      ['₹ 70.00', 'Used the last price.', 'It is 41 days old, and 30 calendar days is the limit.'],
      ['₹ 45.00', 'Took the net worth less 10%.', 'The rule averages net worth and earnings, even if the earnings are nil.', 'key'],
      ['₹ 9.00', 'Took the loss at a quarter of the P/E.', 'A loss counts as nil here. It has lowered the net worth already.'],
      '₹ 22.50',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The marketing head of an asset management company proposes: “Our fund of small firms is first in its class this year. Let us advertise the one-year return and take in ₹ 5,000 crore.” The fund has ₹ 900 crore, and most of its shares trade for less than ₹ 2 crore a day. What should the trustees say?',
    hints: ['How long would it take to invest the money? Who pays for the moves in price?'],
    working: 'The fund would be more than six times as large. Its shares trade in small sums, so it would drive prices up when it buys and down when it sells.',
    explanation: 'The money cannot be invested in this style without harm to the holders. One year of good results is also no fair picture of the fund.',
    choices: [
      ['Agree, as a larger fund lowers the expense ratio for all', 'Saw only the good side of size.', 'A few basis points of costs are small against the prices that the fund would move.', 'key'],
      ['Agree, if a warning in small print is added', 'Took a warning for a cure.', 'The harm to the holders comes from the size, and not from the wording.'],
      'Refuse: so much money cannot be placed in such shares, and one year proves little',
      ['Refuse, since funds may not advertise returns at all', 'Invented a ban.', 'Returns may be shown, in the form that SEBI has laid down.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: five questions to a fund'),
  cardsLevel(T, 2, 'Cards: returns, yardsticks, values'),
  questionLevel(T, 3, 'recognition', 'Terms and fair comparisons', 10, 0.8, { templateIds: ['V26.match-terms-of-judging-a-fund', 'V26.which-figure-answers-the-question', 'V26.true-of-fair-comparisons'] }),
  questionLevel(T, 4, 'practice', 'First sums on growth, lag and value', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Periods, falls and leads', 8, 0.7, { templateIds: ['V26.share-of-rolling-periods-ahead', 'V26.what-a-lead-over-the-index-is-worth', 'V26.largest-fall-from-a-peak', 'V26.rise-needed-after-a-fall'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Returns, falls and benchmarks', 10, 0.7, { templateIds: ['V26.share-of-rolling-periods-ahead', 'V26.what-a-lead-over-the-index-is-worth', 'V26.largest-fall-from-a-peak', 'V26.tf-comparing-schemes', 'V26.expense-ratio-that-makes-two-schemes-equal'] }),
  questionLevel(T, 7, 'medium', 'Costs, values and the manager', 10, 0.7, { templateIds: ['V26.costs-of-trading-behind-the-return', 'V26.expense-ratio-that-makes-two-schemes-equal', 'V26.fair-value-of-a-share-without-trades', 'V26.three-statements-on-valuation', 'V26.assets-at-which-the-manager-breaks-even'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Point-to-point return', definition: 'The compound yearly growth of a NAV between two chosen days.' },
  { term: 'Rolling return', definition: 'The yearly growth of many overlapping periods of the same length, each starting a little later than the one before.' },
  { term: 'Benchmark', definition: 'The index against which a scheme is measured. It has to cover the kind of securities that the scheme may buy.' },
  { term: 'Total return index', definition: 'An index in which the dividends of its shares are invested again.' },
  { term: 'Survivorship bias', definition: 'The error of a record that leaves out schemes which have been closed or merged.' },
  { term: 'Largest fall (drawdown)', definition: 'The deepest drop of a NAV from a peak to a later low, in per cent of the peak.' },
  { term: 'Tracking difference', definition: 'The return of a fund less the return of its index over the same period.' },
  { term: 'Tracking error', definition: 'The yearly standard deviation of the differences between the returns of a fund and of its index.' },
  { term: 'Portfolio turnover ratio', definition: 'The smaller of purchases and sales of a period, divided by average net assets.' },
  { term: 'Non-traded share', definition: 'For the NAV in India: a share that has not been traded on any exchange for 30 calendar days.' },
  { term: 'Thinly traded share', definition: 'For the NAV in India: a share traded in a month for less than ₹ 5 lakh and in fewer than 50,000 shares.' },
  { term: 'Fair value', definition: 'The worth of a security found in good faith by a set method where no fresh market price exists.' },
  { term: 'Valuation agency', definition: 'A firm that supplies prices of bonds and money market papers to all mutual funds.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M7',
    unitTitle: 'Mutual funds',
    title: 'Judging a mutual fund',
    summary: 'Growth from point to point and over rolling periods; the total return index as benchmark; the largest fall and other risks; tracking difference, tracking error and the cost of idle cash; expense ratio and turnover; how traded shares, shares without trades and bonds are valued; and a fund seen by the asset management company and by a single investor.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
