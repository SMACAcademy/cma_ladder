/** V18 Technical analysis: the topic pack. What chart readers look at, how their figures are worked out, and what evidence there is for them. */
import { exponentialAverages, risesAndFalls, simpleAverages, strengthIndex } from '@/engine/investment/technical';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { candlePicture, headPicture } from './V18.drawing';

const T = 'V18';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'The idea behind charts', oneLiner: 'Price and volume in place of accounts: where is the price heading?', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Dow theory and trends', oneLiner: 'Tide, waves and ripples. A rise has rising highs and rising lows.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Charts, support and resistance', oneLiner: 'Four kinds of chart, and the prices at which a share has turned before.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Price patterns and Elliott waves', oneLiner: 'Shapes that are read as a turn or as a pause.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Moving averages', oneLiner: 'Simple or exponential: they smooth the price and lag behind it.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Strength and speed of a move', oneLiner: 'Relative strength index, stochastic, and strength against the market.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Volume, breadth and mood', oneLiner: 'How many shares and traders stand behind a move?', links: ['c6', 'c8'] },
  { id: 'c8', title: 'What is the evidence?', oneLiner: 'A rule counts only if it beats holding, after costs, on fresh prices.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Eight closing prices of a lamp maker. */
export const CLOSES = [100, 104, 102, 106, 110, 108, 112, 109];
export const SIMPLE = simpleAverages(CLOSES, 3);
export const EXPONENTIAL = [SIMPLE[0] as number, ...exponentialAverages(SIMPLE[0] as number, CLOSES.slice(3), 3)];
export const MOVES = risesAndFalls(CLOSES);
export const INDEX = strengthIndex(MOVES.rises / 7, MOVES.falls / 7);
const d2 = (x: number) => toDecimals(x, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'On day 9, Kumud Lamps closes at ₹ 109 again. What happens to its simple 3-day average, which stood at ₹ 109.67 on day 8?',
    hints: ['Which price drops out on day 9?'],
    working: 'Day 9 covers days 7, 8 and 9: (112 + 109 + 109) ÷ 3 = ₹ 110.',
    explanation: 'The average rises to ₹ 110, though the price stands still. The close of day 6, ₹ 108, drops out, and ₹ 109 comes in.',
    choices: [
      ['It stays at ₹ 109.67, as the price has not moved', 'Looked at the last two prices alone.', 'What counts is the price that drops out, here ₹ 108.', 'key'],
      'It rises to ₹ 110, as ₹ 108 drops out and ₹ 109 comes in',
      ['It falls to ₹ 109, as this is the latest price', 'Took the price for the average.', 'All three days carry the same weight.'],
      ['It falls to ₹ 109.33, as the average follows the price down', 'Moved it halfway to the price.', 'This would be the exponential way of thinking. The simple average drops an old price.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A rule traded a share 30 times in a year, in and out, and gained 9% before costs. Each round trip costs 0.4% of the price. Holding the share all year would have gained 6%, at the cost of one round trip. What did the rule bring beside holding?',
    conventions: ['Add percentages, without compounding.'],
    hints: ['How much did 30 round trips cost?'],
    working: 'Rule: 9% − 30 × 0.4% = −3%. Holding: 6% − 0.4% = 5.6%.',
    explanation: 'The rule lost 3% and lay 8.6 points behind holding. It had won 9% before costs, but 30 round trips cost 12%.',
    choices: [
      ['3 points more than holding: 9% against 6%', 'Left out the costs.', 'They are paid on each of the 30 round trips.', 'key'],
      ['3 points more than holding: 8.6% against 5.6%', 'Charged the rule for one round trip only.', 'It traded 30 times.'],
      '8.6 points less than holding: a loss of 3% against 5.6%',
      ['9 points less than holding: a loss of 3% against 6%', 'Charged only the rule.', 'Holding costs one round trip too.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Reading prices, not accounts**',
      'Technical analysis looks at **past prices and trading volume** of a share, an index or a currency. Its followers, called chart readers or technicians, start from three beliefs:',
      '- All that is known is already in the price.',
      '- Prices move in **trends** that last for a while.',
      '- Crowds behave in like ways again and again, so patterns come back.',
      '',
      'Fundamental analysis asks **what a share is worth**. Technical analysis asks **where its price is heading**. Whether the second question can be answered from past prices is disputed. The last part of this lesson looks at the evidence. You should know the tools either way: exams ask for them, and many traders use them.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Trends and charts**',
      '**Dow theory** compares the market with the sea. The **primary trend** is the tide and lasts for a year or more. **Secondary movements** are waves against it, over weeks or months. **Minor movements** of days are ripples without meaning. In a rise, both highs and lows go up. Two averages have to confirm each other, and volume should grow with the trend. Signals come late: the turn itself is seen only afterwards.',
      '**Support** is a price at which buyers have come in several times, **resistance** one at which sellers have. A close beyond it, on high volume, is called a breakout. An old resistance is then read as a new support.',
      '',
      '**Four charts:**',
      '- **Line:** closing prices only.',
      '- **Bar:** a stroke from low to high, with marks for open and close.',
      '- **Candlestick:** a body between open and close, with shadows to high and low.',
      '- **Point and figure:** crosses and circles for moves of a set size, without a scale of time.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: candlePicture(),
    alt: 'Two candles. The light one stands for a day with a gain: the body reaches from the opening price up to the close. The dark one stands for a day with a loss: the body reaches from the opening price down to the close. Thin lines, the shadows, reach to the highest and the lowest price.',
  },
  {
    type: 'example',
    title: 'Worked example: eight days of Kumud Lamps',
    md: [
      'Kumud Lamps Ltd closes at the prices in the table. A chart reader wants the 3-day averages and the relative strength index over the 7 changes.',
      '',
      '**Simple average, day 4:** (104 + 102 + 106) ÷ 3 = 104. Each day, the oldest price drops out.',
      '**Exponential average:** the newest price weighs 2 ÷ (3 + 1) = 0.5. It starts on day 3 with the simple average of 102. Day 4: 0.5 × 106 + 0.5 × 102 = 104. Day 5: 0.5 × 110 + 0.5 × 104 = 107.',
      `**Relative strength index:** the rises add up to ${MOVES.rises}, the falls to ${MOVES.falls}. Average gain ÷ average loss = ${MOVES.rises} ÷ ${MOVES.falls} = ${toDecimals(MOVES.rises / MOVES.falls, 3)}. Index = 100 − 100 ÷ ${toDecimals(1 + MOVES.rises / MOVES.falls, 3)} = **${toDecimals(INDEX, 1)}**.`,
      '',
      '**How it is read:** up to day 7, both averages rise with the price, so the trend is up. The index is close to 70, above which chart readers speak of an overbought share. On day 8 the price closes below both averages, for the first time, and both turn down. A cautious reader calls this a first warning, and no more.',
    ].join('\n'),
    table: {
      caption: 'Closing prices and 3-day averages (₹)',
      head: ['Day', 'Close', 'Simple', 'Exponential'],
      rows: CLOSES.map((c, i) => [String(i + 1), String(c), i < 2 ? '—' : d2(SIMPLE[i - 2] as number), i < 2 ? '—' : d2(EXPONENTIAL[i - 2] as number)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: headPicture(),
    alt: 'A head-and-shoulders top. The price peaks at 612, at 660 and at 610, with lows at 570 between. The line through the lows is the neckline. The head stands 90 above it. After the break below the neckline, the target is said to lie 90 below it, at 480.',
  },
  {
    type: 'text',
    md: [
      '**Patterns, waves and other figures**',
      '- **Read as a turn:** head and shoulders, double top and double bottom, rounding bottom, V shape (a sharp turn without a pause).',
      '- **Read as a pause:** flag, a small channel against the trend; pennant, a small narrowing range; cup and handle, a wide bowl with a small dip at its right rim. Triangles are mostly put here too.',
      '- **Gap:** a range of prices at which nobody traded, as the share opens well above or below the day before. With heavy volume, it is read as a strong push in that direction.',
      '- **Crossing of the 50-day and the 200-day average:** called a golden cross if the short one moves above the long one, and a death cross if it moves below.',
      '- **Elliott waves:** five with the main trend (1, 3 and 5 forward, 2 and 4 back), then a correction of three. In the correction, A and C run against the main trend, and B with it.',
      '- **Stochastic %K:** (close − lowest low) ÷ (highest high − lowest low) × 100. **%D** is its 3-day average. High figures (above 80, some say 70) are called overbought, low ones (below 20 or 30) oversold. %K crossing above %D is read as a sign to buy, and crossing below as a sign to sell.',
      '- **Relative strength:** price ÷ index of the market. It rises if the share does better than the market, even while both fall.',
      '- **On-balance volume:** add the volume of days with a higher close, take off that of days with a lower one.',
      '- **Breadth:** the advance–decline line adds up shares that rose less shares that fell. If the index climbs while the line falls, few large firms carry the market.',
      '- **Mood:** puts for each call, cash of funds, opinions in letters. Many readers go against the crowd at extremes.',
      '',
      '**What is the evidence?**',
      'The picture is mixed. Many studies, above all of older prices, report gains for simple rules. Stricter tests count all costs and all the rules that were tried. In large, liquid markets they leave **little or nothing** of these gains, which have also faded over the years. One finding is stronger: shares that did best over the last year went on doing better for some months **on average**. This is called momentum. It has been found in many countries, India among them. It has had sharp setbacks, and frequent trading eats a part of it. No pattern gives certainty.',
      'The reasons for doubt, and the tests behind them, belong to the topic on efficient markets. A chart still has honest uses: it shows history, range and volume at a glance, and a fixed exit keeps a trader disciplined.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do patterns look so convincing?**',
      'Toss a coin two hundred times, go one step up for heads and one down for tails, and draw the line. You will find trends, double tops and even heads with shoulders. Nobody planned them.',
      '',
      'Our eyes are made to find shapes. On a chart of the past we also know what came next, and so we remember the patterns that “worked”. That is why a rule must be written down **before** the test, tried on prices that played no part in finding it, charged with its costs, and compared with simply holding the shares.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Three beliefs of chart readers', 'All news is in the price. Prices move in trends. Patterns come back.', 'Volume and price in place of accounts.', 'Thinking that the first belief proves the other two.'),
  card('c1', 'Technical against fundamental', 'Direction and time from past prices, against value from the business.', 'Below its value, and still falling: both can be true.', 'Asking a chart what a share is worth.'),
  card('c2', 'Dow theory: three movements', 'Primary trend: a year or more. Secondary: weeks or months, against it. Minor: days.', 'Tide, waves, ripples.', 'Taking a fall of six weeks for the end of a bull market.'),
  card('c2', 'When is a trend up?', 'When each high and each low lies above the one before.', 'Highs 120, 131, 140 and lows 108, 117, 126.', 'Looking at the highs only.'),
  card('c2', 'Confirmation in Dow theory', 'A second average of another trade has to give the same signal. Volume should grow with the trend.', 'Makers of goods and those who carry them.', 'Trusting one average alone.'),
  card('c3', 'Support and resistance', 'Prices at which buyers, or sellers, have come in several times.', 'Three turns at about ₹ 240.', 'Taking them for walls. News can break them overnight.'),
  card('c3', 'Candle: body and shadows', 'Body from open to close, light for a gain and dark for a loss. Shadows reach to high and low.', 'Open 218, close 228, high 240, low 207: light body, shadows 12 and 11.', 'Measuring the shadows from the middle of the body.'),
  card('c3', 'Point and figure chart', 'Crosses for rises, circles for falls, each for a set step. No time, no volume.', 'Three weeks without a step: nothing is entered.', 'Reading dates from it.'),
  card('c4', 'Head and shoulders: target', 'Neckline − (head − neckline).', '570 − (660 − 570) = 480.', 'Taking the height off the head or off today’s price.'),
  card('c4', 'Turn or pause?', 'Turn: head and shoulders, double top or bottom, rounding bottom. Pause: flag, pennant.', 'A channel slips down after a jump: a flag, so the rise is likely to go on.', 'Calling a pattern complete before the break.'),
  card('c4', 'Elliott waves', 'Five waves with the trend, three against it. 1, 3, 5 forward; 2, 4 back; then A, B, C.', 'After a rise, A and C fall and B rises.', 'Letting A and C run with the main trend.'),
  card('c5', 'Simple moving average', 'Sum of the latest n closes ÷ n.', '(104 + 102 + 106) ÷ 3 = 104.', 'Forgetting to drop the oldest price.'),
  card('c5', 'Exponential moving average', 'Old average + 2 ÷ (n + 1) × (price − old average).', 'n = 9: 100 + 0.2 × (110 − 100) = 102.', 'Using 1 ÷ n as the weight.'),
  card('c5', 'Crossing of two averages', 'Short average moves above the long one: read as the start of a rise. Below it: read as the start of a fall.', '50 days and 200 days: golden cross upwards, death cross downwards.', 'Using it in a sideways market. It gives one false signal after the other.'),
  card('c6', 'Relative strength index', '100 − 100 ÷ (1 + average gain ÷ average loss). Above 70 overbought, below 30 oversold.', 'Gains 16, losses 7 over 7 days: 69.6.', 'Taking “overbought” for “must fall”.'),
  card('c6', 'Stochastic %K', '(Close − lowest low) ÷ (highest high − lowest low) × 100.', '(115 − 100) ÷ (120 − 100) = 75.', 'Using the range of the last day only.'),
  card('c6', 'Strength against the market', 'Price ÷ index. Change = (1 + share) ÷ (1 + index) − 1.', '+ 10% against + 25%: 1.10 ÷ 1.25 = 0.88, down 12%.', 'Mixing it up with the relative strength index.'),
  card('c7', 'On-balance volume', 'Add volume if the close is higher than the day before, take it off if lower.', '500 + 100 − 40 = 560.', 'Counting a day without a change.'),
  card('c7', 'Advance–decline line', 'Running total of shares that rose less shares that fell.', 'Index up, line down: few large firms carry the rise.', 'Adding shares without a change.'),
  card('c8', 'Fair test of a rule', 'Rule fixed before, fresh prices, failed firms included, costs charged, compared with holding.', '9% − 30 × 0.4% = −3%.', 'Showing a gain and no yardstick.'),
  card('c8', 'What tests have found', 'Simple rules: gains in many studies, but little or nothing left in strict tests after costs. Momentum: a gain on average, with sharp setbacks.', 'The best of 1,000 rules on old prices proves nothing.', 'Taking one rich trader for a proof.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'An index made these turning points in order: high 20,000, low 18,900, high 21,200, low 19,800, high 20,900, low 19,500. How does Dow theory read the last two points?',
    hints: ['Compare each high with the high before, and each low with the low before.'],
    working: 'Highs: 20,000, 21,200, 20,900. Lows: 18,900, 19,800, 19,500. The last high is lower than the one before, and the last low too.',
    explanation: 'The row of rising highs and lows is broken on both sides. This is read as a sign that the rise may be over. A second average should confirm it.',
    choices: [
      ['The rise goes on, as 19,500 is still above the first low', 'Compared with the wrong point.', 'Each low is compared with the one just before it, 19,800.', 'key'],
      ['Nothing can be said, as only closing prices of one day count', 'Mixed up two rules.', 'Turning points are found in closing prices, and there are six of them.'],
      'The rise may be over: a lower high was followed by a lower low',
      ['A new rise has begun, as the last move was a fall', 'Expected each move to turn at once.', 'A lower low speaks against it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Yesterday the 9-day exponential average of a share was ₹ 250. At which closing price today does it rise to exactly ₹ 253?',
    conventions: ['Weight of today’s price = 2 ÷ (days + 1).'],
    hints: ['Which part of the gap between price and old average does the average take over?'],
    working: 'Weight: 2 ÷ 10 = 0.2. 0.2 × (price − 250) = 3, so price − 250 = 15.',
    explanation: 'The share has to close at ₹ 265. The average takes over only one fifth of the gap each day. That is how it smooths, and why it lags.',
    choices: [
      '₹ 265',
      ['₹ 277', 'Used a weight of 1 ÷ 9.', '3 × 9 = 27. The weight is 2 ÷ (9 + 1).', 'key'],
      ['₹ 253', 'Took the average for the price.', 'With a close of ₹ 253, the average would rise by only ₹ 0.60.'],
      ['₹ 253.60', 'Added one fifth of the rise.', 'The rise has to be divided by 0.2, and not multiplied.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In a falling market, the index lost 20% and a share lost 12%. The relative strength index of the share stands at 28. A student writes: “The share is weak in both senses.” Is this right?',
    hints: ['Two figures with almost the same name measure two different things.'],
    working: 'Against the market: 0.88 ÷ 0.80 = 1.10, so 10% up. Index of its own gains and losses: 28, below 30.',
    explanation: 'No. Against the market, the share is strong: the ratio of price to index has gone up by 10%. Against its own past, it is weak: at 28, losses far outweigh gains.',
    choices: [
      ['Yes, as a share that lost 12% cannot be strong', 'Looked at the price alone.', 'Relative strength asks how it did beside the market, which lost more.', 'key'],
      ['No: it is strong in both senses, as it lost less than the market', 'Let one figure speak for both.', '28 on the index of gains and losses shows that its losses outweigh its gains.'],
      'No: it is strong against the market, and weak against its own past',
      ['No: it is weak against the market, and strong against its own past', 'Exchanged the two.', '0.88 ÷ 0.80 is above 1, and 28 is a low figure.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A share jumped from ₹ 300 to ₹ 360 within a week. Since then it has slipped between two parallel lines to ₹ 348, on low volume. A trader says: “Lower highs and lower lows. The rise is over.” What will a chart reader answer?',
    hints: ['Which way does the small channel slope, and what came before it?'],
    working: 'A steep move, then a short narrow channel against it on low volume: this is a flag.',
    explanation: 'A flag is read as a pause within the rise. Only a break decides: upwards out of the channel, and the rise is taken to go on; downwards on high volume, and the reading was wrong.',
    choices: [
      ['Right: lower highs and lows always mean that a trend has turned', 'Applied a rule for months to a few days.', 'Within a primary trend, short moves against it are normal.', 'key'],
      ['This is a head-and-shoulders top, so the price will fall to ₹ 240', 'Saw a pattern that is not there.', 'There are no three peaks and no neckline.'],
      ['This is a double bottom, so the price will rise to ₹ 420', 'Saw a pattern that is not there.', 'There are no two lows after a fall.'],
      'This looks like a flag, which is read as a pause until a break decides',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A house tests 200 rules on ten years of prices. Ten of them beat holding so clearly that chance alone would do so in only 5% of cases. What does this say?',
    hints: ['How many of 200 useless rules would pass such a test by luck?'],
    working: '5% of 200 = 10.',
    explanation: 'Nothing yet. Even if none of the 200 rules had any worth, about ten would pass by luck. The ten have to be tried again on prices that played no part in the choice.',
    choices: [
      ['Each of the ten rules works with a certainty of 95%', 'Forgot that 200 rules were tried.', 'The 5% holds for a single rule that was chosen before the test.', 'key'],
      'Nothing yet, as ten of 200 useless rules would pass by luck',
      ['The other 190 rules are worth using the other way round', 'Turned a missing gain into a loss.', 'Not beating holding clearly does not mean losing steadily.'],
      ['Half of the ten rules are likely to work', 'Guessed a share.', 'The test gives no sign that any of them does.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what charts show and what they do not'),
  cardsLevel(T, 2, 'Cards: trends, patterns, figures, evidence'),
  questionLevel(T, 3, 'recognition', 'Trend, chart or indicator?', 10, 0.8, { templateIds: ['V18.tide-wave-or-ripple', 'V18.which-chart', 'V18.kind-of-indicator', 'V18.match-the-term'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Trends and patterns', 8, 0.7, { templateIds: ['V18.target-of-the-pattern', 'V18.name-the-pattern', 'V18.what-the-chart-reader-says', 'V18.true-of-dow-theory', 'V18.true-of-patterns-and-waves'], handwrittenIds: hwIds(T, 1, 4) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Averages, simple and exponential', 10, 0.7, { templateIds: ['V18.simple-average-today', 'V18.exponential-average-next', 'V18.close-that-keeps-the-average', 'V18.exponential-average-over-days', 'V18.day-of-the-crossing'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Strength, volume and breadth', 10, 0.7, { templateIds: ['V18.strength-index-from-closes', 'V18.stochastic-of-five-days', 'V18.strength-against-the-index', 'V18.on-balance-volume', 'V18.breadth-against-the-index'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Hard cases and the evidence', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Technical analysis', definition: 'The study of past prices and trading volume in order to judge where a price is heading.' },
  { term: 'Primary trend', definition: 'The main direction of a market, which lasts for about a year or longer.' },
  { term: 'Secondary movement', definition: 'A move of weeks or months against the primary trend that takes back a part of it.' },
  { term: 'Support level', definition: 'A price at which buyers have stopped a fall several times.' },
  { term: 'Resistance level', definition: 'A price at which sellers have stopped a rise several times.' },
  { term: 'Breakout', definition: 'A close beyond a support, a resistance or the edge of a pattern.' },
  { term: 'Candlestick chart', definition: 'A chart that shows open, high, low and close of each period as a body with shadows.' },
  { term: 'Point and figure chart', definition: 'A chart of crosses and circles for price moves of a set size, without a scale of time.' },
  { term: 'Head and shoulders', definition: 'A pattern of three peaks with the highest in the middle, read as the end of a rise once the neckline is broken.' },
  { term: 'Cup and handle', definition: 'A wide, bowl-shaped dip followed by a small one at its right rim, read as a pause within a rise.' },
  { term: 'Gap (on a chart)', definition: 'A range of prices at which no share changed hands between two periods.' },
  { term: 'Golden cross and death cross', definition: 'The 50-day average moving above the 200-day average, or below it. The first is read as the start of a rise, the second as that of a fall.' },
  { term: 'Whipsaw', definition: 'A signal that is reversed soon after, common when prices move sideways.' },
  { term: 'Divergence', definition: 'Price and indicator moving in opposite directions, read as a warning that a move is losing force.' },
  { term: 'Flag (chart pattern)', definition: 'A short, narrow channel against a steep move, read as a pause.' },
  { term: 'Elliott waves', definition: 'A way to count price moves as five waves with the trend followed by three against it.' },
  { term: 'Simple moving average', definition: 'The mean of the latest closing prices over a set number of days, each with the same weight.' },
  { term: 'Exponential moving average', definition: 'An average in which the newest price has the largest weight and older ones fade out.' },
  { term: 'Relative strength index', definition: 'A figure from 0 to 100 that compares the average gain with the average loss of a share over some days.' },
  { term: 'Relative strength', definition: 'The price of a share divided by an index of the market.' },
  { term: 'Stochastic oscillator', definition: 'A figure that shows where the latest close lies between the lowest and the highest price of a period.' },
  { term: 'On-balance volume', definition: 'A running total that adds the volume of days with a higher close and takes off that of days with a lower one.' },
  { term: 'Advance–decline line', definition: 'A running total of the shares that rose less those that fell.' },
  { term: 'Momentum (of shares)', definition: 'The finding that shares which rose most over the last months have, on average, gone on doing better for a time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M5',
    unitTitle: 'Introduction to security analysis',
    title: 'Technical analysis',
    summary: 'What chart readers look at: trends in Dow theory, support and resistance, four kinds of chart, patterns and Elliott waves; simple and exponential moving averages, relative strength index, stochastic, volume and breadth with their figures; how it differs from fundamental analysis, and what the evidence says about it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
