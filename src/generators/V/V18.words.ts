/** V18 word templates: the idea behind charts, trends, kinds of chart, patterns and waves, kinds of indicator, breadth and mood, and what the evidence says. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V18.shared';

// ---------------------------------------------------------------- c1

const TERMS: [string, string][] = [
  ['Trend', 'The main direction of prices over a stretch of time'],
  ['Support', 'A price at which buyers have come in again and again'],
  ['Resistance', 'A price at which sellers have come in again and again'],
  ['Moving average', 'The mean of the latest prices, worked out afresh each day'],
  ['Breakout', 'A close beyond the edge of a pattern'],
  ['Oscillator', 'A figure that swings between fixed bounds, such as 0 and 100'],
  ['Neckline', 'The line through the lows on both sides of the head'],
  ['Breadth', 'How many shares take part in a move of the market'],
  ['Trading volume', 'How many shares changed hands in a period'],
  ['Whipsaw', 'A signal that is reversed soon after, at the cost of a trade'],
  ['Divergence', 'Price and indicator move in opposite directions'],
  ['Correction', 'A move against the main trend that takes back a part of it'],
];
const BASIS: Fact[] = [
  fact('Technical analysis looks at price and volume, and not at the accounts of the company.', 'Technical analysis starts from the accounts of the company and ends with its price.', 'Its followers hold that everything known is already in the price.'),
  fact('Chart readers assume that prices move in trends which last for a while.', 'Chart readers assume that each move of a price is independent of the one before.', 'If moves were independent, past prices would be of no help.'),
  fact('The same tools can be used for shares, indices, goods and currencies.', 'The tools can be used only for shares, as only these have a company behind them.', 'All that is needed is a price that is quoted often.'),
  fact('Fundamental analysis asks what a share is worth. Technical analysis asks where its price is heading.', 'Technical analysis asks what a share is worth. Fundamental analysis asks where its price is heading next week.', 'The one looks for value, the other for direction and time.'),
  fact('Two chart readers can read the same chart in different ways.', 'Two chart readers must come to the same result, as they see the same chart.', 'Where a trend line runs or a pattern ends is a matter of judgement.'),
  fact('Some analysts choose shares by fundamentals and use charts only for the time of the trade.', 'An analyst who uses fundamentals cannot use charts as well.', 'The two methods answer different questions.'),
  fact('Technical analysis is mostly used for shorter periods than fundamental analysis.', 'Technical analysis is mostly used for longer periods than fundamental analysis.', 'Price patterns are read over days to months, value over years.'),
  fact('Chart readers hold that crowds react to like situations in like ways.', 'Chart readers hold that crowds never react twice in the same way.', 'This is why they expect patterns to come back.'),
  fact('That all news is in the price does not by itself prove that prices follow patterns.', 'If all news is in the price, prices must follow patterns.', 'Rather the opposite: if all news is in the price, only new facts move it, and these cannot be foreseen.'),
  fact('Volume is used beside price to judge how strong a move is.', 'Volume is left out, as only the price counts.', 'A break with heavy trading is trusted more than one with little.'),
  fact('A chart needs a share that is traded often enough.', 'A chart works best for shares that are hardly ever traded.', 'If there are few trades, a single order draws the pattern.'),
  fact('Chart readers often speak of what is likely, and set a point at which they admit an error.', 'Chart readers can say with certainty where a price will go.', 'No method foresees prices with certainty.'),
];

// ---------------------------------------------------------------- c2

type Move = 'primary' | 'secondary' | 'minor' | 'line';
const MOVES: Record<Move, Category> = {
  primary: { label: 'Primary trend', means: 'It is the main direction of the market and lasts for about a year or for several years.', chosen: 'Took it for the main direction.' },
  secondary: { label: 'Secondary movement', means: 'It runs against the main direction for weeks or a few months and takes back a part of the move.', chosen: 'Took it for a reaction against the main direction.' },
  minor: { label: 'Minor movement', means: 'It is the up and down of days, and the theory gives it no weight.', chosen: 'Took it for the noise of single days.' },
  line: { label: 'Sideways line', means: 'Prices stay within a narrow band for weeks, until one side gives way.', chosen: 'Took it for a market without direction.' },
};
const SEAS: Item<Move>[] = [
  item('Over two and a half years, each high of the index lies above the one before, and so does each low.', 'primary', 'secondary', 'Rising highs and rising lows over years are the mark of a bull market.'),
  item('The index has fallen for sixteen months. Each recovery ended below the last one.', 'primary', 'secondary', 'Falling highs over more than a year are the mark of a bear market.'),
  item('Between the spring of one year and the autumn of the next, the index gained 70%, with two pauses on the way.', 'primary', 'line', 'The pauses do not change the main direction.'),
  item('A bear market runs for its second year. Company after company cuts its dividend, and prices make new lows every few months.', 'primary', 'secondary', 'This is the long fall itself, and not a reaction.'),
  item('In the second year of a rising market, the index falls for seven weeks and gives back about half of the last rise. Then it climbs to a new high.', 'secondary', 'primary', 'It is a reaction within a rise that goes on.'),
  item('A market has fallen for a year. Within five weeks it wins back 40% of the last leg down, and then sinks to a new low.', 'secondary', 'primary', 'Rallies within a bear market belong here. They end below the last high.'),
  item('After a rise of eight months, holders take profits. Prices give back a third of the gain in six weeks, and trading gets quiet.', 'secondary', 'line', 'It takes back a part of the move and lasts for weeks.'),
  item('A long rise is interrupted for two months. The index falls by 9%, but stays well above the low from which the rise began.', 'secondary', 'primary', 'The lows are still rising, so the main direction holds.'),
  item('The index loses 0.8% on Tuesday and wins 0.6% on Wednesday. Nobody can name a cause.', 'minor', 'secondary', 'Single days say nothing on the trend.'),
  item('A rumour lifts prices in the morning. By the next evening the rise is gone.', 'minor', 'secondary', 'It lasted for hours, and such moves can be caused by a few large orders.'),
  item('Within one week, the index moves up on three days and down on two, and ends where it began.', 'minor', 'line', 'A week is too short for a line in the sense of the theory.'),
  item('For five weeks the index has stayed between 22,400 and 22,900. Buyers and sellers seem to be in balance.', 'line', 'minor', 'The band is narrow and lasts for weeks. The break decides the direction.'),
  item('For two months, each rise of the index ends about 2% above, and each fall about 2% below, the same level.', 'line', 'secondary', 'There is no net move at all, so it is no reaction.'),
  item('Prices have moved within a band of 4% for seven weeks, on falling volume, after a long rise.', 'line', 'secondary', 'Nothing of the rise is given back. The market waits.'),
];
const DOW: Fact[] = [
  fact('In a rising primary trend, both the highs and the lows rise.', 'In a rising primary trend, the highs rise while the lows fall.', 'Falling lows would show that sellers are gaining.'),
  fact('Dow theory asks that two averages of different trades confirm each other.', 'Dow theory asks for one average only, as a second would confuse the signal.', 'If makers of goods do well, those who carry the goods should do well too.'),
  fact('Volume should grow when prices move in the direction of the main trend.', 'Volume should shrink when prices move in the direction of the main trend.', 'A move with many traders behind it is taken more seriously.'),
  fact('A trend is taken to be in force until there are clear signs that it has turned.', 'A trend is taken to be over after the first week against it.', 'A reaction of weeks is a part of the trend.'),
  fact('Signals of Dow theory come late, after a part of the move is over.', 'Signals of Dow theory come at the highest and the lowest price.', 'The turn is confirmed only by the next high or low, and by the second average.'),
  fact('The theory says little on how long a trend will last or how far it will go.', 'The theory says how long a trend will last and how far it will go.', 'It speaks of the direction only.'),
  fact('The averages are held to take in everything that is known.', 'The averages are held to take in only the published accounts.', 'Hopes, fears and forecasts of all traders go into the prices.'),
  fact('Closing prices count, and not the extremes within a day.', 'The highest and lowest prices within a day count, and not the close.', 'Moves within a day may be chance.'),
  fact('The first phase of a bull market begins while the news is still bad.', 'The first phase of a bull market begins when the news is best.', 'Well-informed buyers come in when others have given up. The crowd follows later.'),
  fact('A lower high followed by a lower low is read as a sign that a rise may be over.', 'A lower high followed by a lower low is read as a sign that a rise is gaining strength.', 'The row of rising highs and lows is broken.'),
  fact('Dow theory was made for the market as a whole, and not for one share.', 'Dow theory was made for single shares, and not for the market.', 'A single share can move for reasons of its own.'),
  fact('A trend line of a rise is drawn along the lows.', 'A trend line of a rise is drawn along the highs.', 'The line shows where buyers came in. A close below it is taken as a warning.'),
];

// ---------------------------------------------------------------- c3

type Chart = 'line' | 'bar' | 'candle' | 'points';
const CHARTS: Record<Chart, Category> = {
  line: { label: 'Line chart', means: 'It joins the closing prices, and shows nothing else of the day.', chosen: 'Took it for a line of closing prices.' },
  bar: { label: 'Bar chart', means: 'It draws a plain upright line from low to high for each period, with small marks for the prices.', chosen: 'Took it for a chart with plain bars.' },
  candle: { label: 'Candlestick chart', means: 'It draws a body between open and close, light or dark, with shadows to high and low.', chosen: 'Took it for a chart with bodies and shadows.' },
  points: { label: 'Point and figure chart', means: 'It enters crosses and circles for moves of a set size, and has no scale of time.', chosen: 'Took it for a chart of crosses and circles.' },
};
const PAPERS: Item<Chart>[] = [
  item('A newspaper prints one curve of a share for the year. Only the last price of each day went into it.', 'line', 'bar', 'One price for each day, joined to a curve.'),
  item('A student wants to compare five shares over ten years on one sheet and cares only for the closing prices.', 'line', 'candle', 'Only a plain curve keeps five shares readable.'),
  item('A chart shows that a share closed higher than the day before, but not whether it had been higher still at noon.', 'line', 'bar', 'The high of the day is missing, so only closes were used.'),
  item('Each day is an upright stroke from the lowest to the highest price. A short mark on its right shows the close.', 'bar', 'candle', 'There is a stroke with marks, but no body.'),
  item('Each week is drawn as a thin stroke. A mark on the left is the opening price, one on the right the closing price. There are no colours.', 'bar', 'candle', 'All four prices are there, but without a body in light or dark.'),
  item('A reader sees the range of each day at a glance from the length of thin strokes, and has to look for small marks to find the close.', 'bar', 'candle', 'Range and marks belong to this chart.'),
  item('A dark block shows at once that sellers had the better of the day. A thin line above it shows how high buyers had pushed the price.', 'candle', 'bar', 'The dark body stands for a close below the opening price, the thin line for the upper shadow.'),
  item('On one day the opening and closing prices are the same, so the body shrinks to a dash between two long shadows.', 'candle', 'bar', 'Readers take such a day for a balance of buyers and sellers.'),
  item('A method from the old rice trade of Japan colours the space between the first and the last price of the day.', 'candle', 'bar', 'The body lies between open and close.'),
  item('A tall light block follows a small dark one and covers it fully. Readers speak of a change of mood.', 'candle', 'bar', 'Light and dark bodies are compared from day to day.'),
  item('Nothing is entered for three weeks, as the share has not moved by the set step of ₹ 5.', 'points', 'line', 'Entries follow the price and not the calendar.'),
  item('Crosses rise in one column. When the price turns by three steps, a new column of circles begins.', 'points', 'bar', 'Each change of direction starts a new column.'),
  item('A reader finds neither dates nor volume along the lower edge, but sees clearly at which prices the share has turned before.', 'points', 'line', 'The chart leaves out time and small moves.'),
];

type Reading = 'upOn' | 'upEnds' | 'downOn' | 'downEnds';
const READINGS: Record<Reading, Category> = {
  upOn: { label: 'The rise is likely to go on', means: 'This is said if a rising share breaks upwards out of a pause.', chosen: 'Read it as a sign for more of the rise.' },
  upEnds: { label: 'The rise may be over', means: 'This is said if a rising share fails to make new highs or breaks a floor.', chosen: 'Read it as the end of a rise.' },
  downOn: { label: 'The fall is likely to go on', means: 'This is said if a falling share breaks downwards out of a pause.', chosen: 'Read it as a sign for more of the fall.' },
  downEnds: { label: 'The fall may be over', means: 'This is said if a falling share fails to make new lows or breaks a ceiling.', chosen: 'Read it as the end of a fall.' },
};
const SIGNALS: Item<Reading>[] = [
  item('A share has doubled in a year. For three weeks it moved sideways in a small falling channel, on low volume. Today it breaks out above the channel, on high volume.', 'upOn', 'downEnds', 'A pause against the trend that breaks in its direction is a flag.'),
  item('A share has been rising for months and has met sellers at ₹ 300 four times. Today it closes at ₹ 312, on the highest volume of the year.', 'upOn', 'upEnds', 'A ceiling is broken in the direction of the trend. Readers now expect it to serve as a floor.'),
  item('In a long rise, the range of a share gets narrower for two weeks, with lower highs and higher lows. Then it closes well above the last high.', 'upOn', 'upEnds', 'The narrow range is a pennant. The break upwards carries the trend on.'),
  item('After a long rise, a share reaches ₹ 480, falls to ₹ 450, climbs to ₹ 479 and turns down again. Today it closes at ₹ 443.', 'upEnds', 'downOn', 'Two tops at about the same height and a close below the low between them form a double top.'),
  item('After a rise of two years, a share peaks at ₹ 610, then at ₹ 660, then at ₹ 612. Both lows between were near ₹ 570. Today it closes at ₹ 561.', 'upEnds', 'upOn', 'Three peaks, the middle one highest, and a close below the neckline: a head-and-shoulders top.'),
  item('A share has risen for a year along a line through its lows. Today it closes clearly below this line, on heavy trading.', 'upEnds', 'downOn', 'The trend was up until now, and its line is broken.'),
  item('A share makes a new high at ₹ 900, but on much lower volume than at its last high, and its strength index stays below the earlier peak.', 'upEnds', 'upOn', 'Price and indicator part company. Readers speak of a divergence.'),
  item('A share has lost half of its value. For two weeks it drifted slightly upwards on low volume. Today it falls below the lower edge of this drift, on high volume.', 'downOn', 'upEnds', 'A small rise within a fall that breaks downwards is a bearish flag.'),
  item('A falling share found buyers at ₹ 150 three times. Today it closes at ₹ 143, on heavy trading.', 'downOn', 'downEnds', 'A floor gives way in the direction of the trend.'),
  item('In a long fall, a share recovers to its falling 200-day average, turns there and closes at a new low.', 'downOn', 'downEnds', 'The average acted as a ceiling, and the row of falling lows goes on.'),
  item('After a long fall, a share touches ₹ 80, recovers to ₹ 92, falls to ₹ 81 and climbs again. Today it closes at ₹ 95.', 'downEnds', 'upOn', 'Two lows at about the same level and a close above the high between them form a double bottom.'),
  item('A share fell for eight months, then moved in a wide, shallow curve for ten weeks. Volume dried up at the bottom and grows as the price climbs above the rim.', 'downEnds', 'upOn', 'This is a rounding bottom. The trend was down before it.'),
  item('A share fell for a year. Its lows were ₹ 210, then ₹ 180, then ₹ 208, and the highs between were near ₹ 236. Today it closes at ₹ 244.', 'downEnds', 'upOn', 'This is the head-and-shoulders pattern upside down, and the neckline is broken from below.'),
];

// ---------------------------------------------------------------- c4

type Shape = 'headTop' | 'doubleBottom' | 'flag' | 'triangle' | 'rounding';
const SHAPES: Record<Shape, Category> = {
  headTop: { label: 'Head-and-shoulders top', means: 'It has three peaks, of which the middle one is the highest, after a rise.' },
  doubleBottom: { label: 'Double bottom', means: 'It has two lows at about the same price, after a fall.' },
  flag: { label: 'Flag', means: 'It is a short, narrow channel that slopes against a steep move before it.' },
  triangle: { label: 'Symmetrical triangle', means: 'Its highs fall and its lows rise until the two lines meet.' },
  rounding: { label: 'Rounding bottom', means: 'It is a wide, shallow curve over weeks or months, after a fall.' },
};
const FORMS: Item<Shape>[] = [
  item('A share peaks at ₹ 420, falls to ₹ 390, peaks at ₹ 455, falls to ₹ 392, and peaks at ₹ 418.', 'headTop', 'triangle', 'The middle peak stands above two lower ones of like height, and the lows are level.'),
  item('Volume is heavy at the first peak, lighter at the higher second one, and thin at the third, which ends at the height of the first.', 'headTop', 'doubleBottom', 'Buyers get fewer with each peak. The middle one is the highest.'),
  item('A line through the two lows between three peaks is broken at ₹ 610, after a long rise. The middle peak was ₹ 690, the others about ₹ 650.', 'headTop', 'rounding', 'The line is the neckline.'),
  item('A share falls to ₹ 121, recovers to ₹ 134, falls to ₹ 122, and then climbs above ₹ 134.', 'doubleBottom', 'headTop', 'Two lows at almost the same price, and a break above the high between them.'),
  item('Twice in two months, buyers step in at about ₹ 75. After the second time, the share rises above the peak between the two lows.', 'doubleBottom', 'rounding', 'There are two separate lows, and no slow curve.'),
  item('The chart of a share that had fallen looks like the letter W.', 'doubleBottom', 'triangle', 'The two feet of the letter are the two lows.'),
  item('A share jumps from ₹ 200 to ₹ 240 in five days. Then it slips slowly to ₹ 233 between two parallel lines for eight days.', 'flag', 'triangle', 'A steep move is the pole, and the small channel against it the cloth.'),
  item('After a plunge of 20% in a week, a share creeps upwards for ten days within a narrow band with parallel edges.', 'flag', 'rounding', 'The short channel runs against the plunge. Readers expect the fall to go on.'),
  item('A steep rise pauses for seven days. Highs and lows both slip a little each day, at the same pace, on thin volume.', 'flag', 'triangle', 'The edges are parallel, so they do not meet.'),
  item('The highs are ₹ 330, ₹ 324 and ₹ 319, the lows between them ₹ 301, ₹ 306 and ₹ 311.', 'triangle', 'flag', 'The highs fall and the lows rise.'),
  item('For two months, each swing of a share is smaller than the last, from above and from below alike.', 'triangle', 'flag', 'The range narrows from both sides to a point.'),
  item('Two trend lines, one falling and one rising, meet in three weeks from now if they are drawn on. The share still moves between them.', 'triangle', 'headTop', 'Lines that meet are the mark of this shape.'),
  item('A share sinks more and more slowly over four months, lies still for weeks, and then climbs, slowly at first. Trading is thinnest in the middle.', 'rounding', 'doubleBottom', 'The turn is slow and has no sharp low.'),
  item('The chart of a share that had fallen looks like a wide bowl.', 'rounding', 'doubleBottom', 'Decline and rise take about the same time and form one curve.'),
];
const WAVES: Fact[] = [
  fact('In Elliott’s count, a full cycle has five waves with the main trend and three against it.', 'In Elliott’s count, a full cycle has three waves with the main trend and five against it.', 'Waves 1 to 5 carry the trend, and waves A to C correct it.'),
  fact('Waves 2 and 4 of a rise go down.', 'Waves 2 and 4 of a rise go up.', 'They are the pauses between the three upward waves 1, 3 and 5.'),
  fact('In the correction after a rise, waves A and C fall and wave B rises.', 'In the correction after a rise, waves A and C rise and wave B falls.', 'The correction as a whole runs against the rise.'),
  fact('In Elliott’s rules, wave 2 does not go back beyond the start of wave 1.', 'In Elliott’s rules, wave 2 must go back beyond the start of wave 1.', 'If it did, the count would have to begin afresh.'),
  fact('Two readers often count the waves of one chart in different ways.', 'The waves of a chart can be counted in one way only.', 'Each wave holds smaller waves, so there is room for more than one count.'),
  fact('A reversal pattern needs a trend before it.', 'A reversal pattern can form without any trend before it.', 'There must be something to turn round.'),
  fact('A pattern counts as complete when the price closes beyond its edge.', 'A pattern counts as complete as soon as its shape can be seen.', 'Until the break, the price may stay in the pattern or leave it on the other side.'),
  fact('Flags and pennants are read as pauses within a trend.', 'Flags and pennants are read as the end of a trend.', 'They are patterns of continuation.'),
  fact('A break on heavy volume is trusted more than one on thin volume.', 'A break on thin volume is trusted more than one on heavy volume.', 'With few trades, chance can carry the price over the line.'),
  fact('After a break, an old resistance is often read as a new support.', 'After a break, an old resistance loses all meaning.', 'Those who sold too early may buy when the price comes back to it.'),
  fact('A gap is a range of prices at which no trade took place between two days.', 'A gap is a day on which the exchange was closed.', 'It arises if a share opens above the high or below the low of the day before.'),
  fact('The usual target of a head-and-shoulders top is measured from the neckline.', 'The usual target of a head-and-shoulders top is measured from the peak of the head.', 'The height from neckline to head is carried down from the neckline.'),
];

// ---------------------------------------------------------------- c7

type Tool = 'trend' | 'swing' | 'breadth' | 'mood';
const TOOLS: Record<Tool, Category> = {
  trend: { label: 'Follower of the trend', means: 'It smooths past prices and turns after they have turned.', chosen: 'Took it for a smoothing of prices.' },
  swing: { label: 'Oscillator', means: 'It measures the speed or the place of a price within bounds, to find moves that went too far.', chosen: 'Took it for a measure of speed.' },
  breadth: { label: 'Measure of breadth', means: 'It counts how many shares of the market take part in a move.', chosen: 'Took it for a count of shares.' },
  mood: { label: 'Measure of mood', means: 'It shows what traders expect or fear. Many readers use it against the crowd.', chosen: 'Took it for a sign of the mood of traders.' },
};
const INSTRUMENTS: Item<Tool>[] = [
  item('The mean closing price of the last 200 days', 'trend', 'breadth', 'It smooths the price of one share or index and lags behind it.'),
  item('An average of prices in which the newest price has the greatest weight', 'trend', 'swing', 'This is an exponential moving average.'),
  item('Two averages, one over 20 and one over 50 days, whose crossing gives the signal', 'trend', 'swing', 'Both follow the price. Their crossing shows a turn that has already happened.'),
  item('A line drawn along the rising lows of a share', 'trend', 'breadth', 'A trend line shows direction and pace of a rise.'),
  item('A figure from 0 to 100 that compares the average gain with the average loss of 14 days', 'swing', 'trend', 'This is the relative strength index.'),
  item('A figure that shows where today’s close stands between the highest and the lowest price of 14 days', 'swing', 'breadth', 'This is the stochastic figure %K.'),
  item('The change in price over the last ten days, in per cent, which swings around nil', 'swing', 'trend', 'The rate of change measures the speed of the move.'),
  item('Shares that rose less shares that fell, added up day after day', 'breadth', 'swing', 'This is the advance–decline line.'),
  item('The part of all shares that trade above their own 200-day average', 'breadth', 'trend', 'The average serves only to sort the shares. What is measured is how many take part.'),
  item('The number of shares at their highest price of the year less those at their lowest', 'breadth', 'mood', 'It counts shares, and shows if a rise has a wide base.'),
  item('The number of put options traded for each call option', 'mood', 'breadth', 'Many puts show fear, many calls hope.'),
  item('The cash that share funds hold, as a part of their assets', 'mood', 'breadth', 'Much cash shows caution. It could still be spent on shares, so some read it as good for prices.'),
  item('The part of investment letters that expect falling prices', 'mood', 'breadth', 'It is a poll of opinions.'),
  item('Money that traders have borrowed to buy shares, compared with last year', 'mood', 'swing', 'Buying on loan grows with confidence.'),
];
const CROWD: Fact[] = [
  fact('If the index rises while more shares fall than rise, few large companies carry it.', 'If the index rises, more shares must have risen than fallen.', 'An index weighted by market value moves with its largest members.'),
  fact('A high number of puts for each call is read by many as a sign that fear has gone far.', 'A high number of puts for each call shows that traders expect rising prices.', 'Puts gain when prices fall. Those who act against the crowd take much fear as a hopeful sign.'),
  fact('The level of the on-balance volume has no meaning, only its direction.', 'The level of the on-balance volume shows how many shares a company has issued.', 'It depends on the day from which it is added up.'),
  fact('The relative strength index compares a share with its own past.', 'The relative strength index compares a share with the market.', 'The ratio of share price to index compares it with the market.'),
  fact('A share can stay overbought for weeks in a strong rise.', 'A share has to fall within days once it is overbought.', 'The word describes the speed of the past move. It sets no date.'),
  fact('A crossing of two averages gives many false signals if prices move sideways.', 'A crossing of two averages works best if prices move sideways.', 'The lines then cross again and again, and each crossing costs a trade.'),
  fact('A longer average gives fewer signals and gives them later.', 'A longer average gives more signals and gives them earlier.', 'Each new price weighs less in it.'),
  fact('An exponential average reacts faster to a new price than a simple one over the same number of days.', 'A simple average reacts faster to a new price than an exponential one over the same number of days.', 'The newest price weighs 2 ÷ (n + 1) against 1 ÷ n.'),
  fact('The relative strength index is 50 if average gain and average loss are equal.', 'The relative strength index is 0 if average gain and average loss are equal.', '100 − 100 ÷ (1 + 1) = 50.'),
  fact('A longer period makes the relative strength index calmer.', 'A longer period makes the relative strength index jump about more.', 'A single day weighs less among many.'),
  fact('Large cash holdings of funds can be read in two ways.', 'Large cash holdings of funds can be read only as a bad sign for prices.', 'They show caution, but they are also money that can still flow into shares.'),
  fact('Several indicators worked out from the same prices are no independent witnesses.', 'If four indicators worked out from the same prices agree, the signal is four times as sure.', 'They repeat much the same news in other forms.'),
];

// ---------------------------------------------------------------- c8

const EVIDENCE: Fact[] = [
  fact('A rule has to be compared with simply holding the shares over the same time.', 'A rule that brought a gain has thereby proved its worth.', 'In a rising market, most rules that buy shares bring a gain.'),
  fact('Costs of trading can turn a small edge of a rule into a loss.', 'Costs of trading play no part, as they are the same for all traders.', 'A rule that trades often pays them often. Whoever holds pays them once.'),
  fact('If hundreds of rules are tried on old prices, some will look good by chance.', 'If a rule is the best of hundreds tried on old prices, it is sure to work.', 'It has to be tested on prices that played no part in the choice.'),
  fact('Strict tests find that simple chart rules bring little or nothing after costs in large, liquid markets.', 'Strict tests agree that simple chart rules bring a steady gain after costs in large, liquid markets.', 'Many older studies report gains. Most of these vanish once all costs and all the rules tried are counted.'),
  fact('Studies in many markets have found that shares which rose most in the last year went on doing better for some months, on average.', 'No study has ever found any link between past and later returns.', 'This is called momentum. It is an average with sharp setbacks, and frequent trading eats a part of it.'),
  fact('A pattern that many traders act on tends to lose its value.', 'A pattern gets more reliable the more traders act on it.', 'They buy earlier and earlier, until nothing is left of the gain.'),
  fact('That a well-known trader became rich by charts proves little.', 'That a well-known trader became rich by charts proves that charts work.', 'Out of many traders, some succeed by chance. Those who failed are not in the news.'),
  fact('People see patterns even in prices drawn by lot.', 'A clear pattern on a chart cannot arise by chance.', 'Series of coin tosses also show heads, shoulders and trends.'),
  fact('A test must use only prices that were known when the rule gave its signal.', 'A test may buy at the lowest price of a day on which the signal came at the close.', 'Nobody can buy at a price that had passed before the signal came.'),
  fact('A test that leaves out companies which have failed makes a rule look better than it was.', 'A test should leave out companies which have failed, as they are no longer listed.', 'At the time, the rule would have bought some of them.'),
  fact('A trend line can be of use for discipline, even if it foretells nothing.', 'Charts are either able to foretell prices or of no use at all.', 'A chart shows history, range and volume at a glance, and a fixed exit limits a loss.'),
  fact('A rule can bring less than holding and still be less risky, as it is out of the market at times.', 'A rule that is out of the market at times carries the same risk as holding.', 'So the risk has to be compared as well as the return.'),
];
type Flaw = 'costs' | 'tried' | 'alive' | 'late' | 'hold';
const FLAWS: Record<Flaw, Category> = {
  costs: { label: 'Costs of trading are left out', means: 'This fits a test that trades often and counts no charges.', chosen: 'Looked for missing costs.' },
  tried: { label: 'The rule was picked from many on the same prices', means: 'This fits a test that shows only the best of many trials.', chosen: 'Looked for a rule that was picked afterwards.' },
  alive: { label: 'Only companies that survived are in the test', means: 'This fits a test on a list of shares that was drawn up at the end.', chosen: 'Looked for missing companies.' },
  late: { label: 'It trades at prices that had already passed', means: 'This fits a test that acts before its signal could be known.', chosen: 'Looked for a use of later knowledge.' },
  hold: { label: 'The gain is not compared with holding the shares', means: 'This fits a test that shows a gain and names no yardstick.', chosen: 'Looked for a missing yardstick.' },
};
const TESTS: Item<Flaw>[] = [
  item('“Our rule changes its position three times a week. Over four years it gained 14% a year against 12% for holding the shares, both before charges.”', 'costs', 'hold', 'About 150 trades a year would eat far more than the lead of two points.'),
  item('“The rule buys small, rarely traded shares each morning and sells them in the evening. On quoted prices it makes 0.2% a day, against nil for holding.”', 'costs', 'late', 'The gap between buying and selling price of such shares alone is larger than 0.2%.'),
  item('“With 400 round trips, the rule beat a holder by ₹ 3 a share. We have not looked at brokerage and taxes on trades.”', 'costs', 'tried', '400 round trips for ₹ 3 leave less than a paisa for the cost of each one.'),
  item('“We tried all pairs of averages from 2 to 250 days on the last ten years. The pair of 17 and 43 days beat holding by 6% a year after costs. So we use it.”', 'tried', 'costs', 'Among thousands of pairs, some win by chance. The pair needs a test on other years.'),
  item('“Of 60 candle patterns, three were followed by rises more often than not, after costs and against holding. We report on these three.”', 'tried', 'hold', 'Out of 60 patterns, some look good by chance alone. The three need a test on other prices.'),
  item('“We changed the limits of the index until the rule had no losing year in the data. Then we worked out its gain on these data.”', 'tried', 'late', 'The rule was fitted to the past. It says little on the future.'),
  item('“We took the 50 companies in the index today and tested the rule on their prices since 2000, after costs and against holding the index.”', 'alive', 'hold', 'Firms that failed or shrank since then are not on the list. The 50 are the winners of these years.'),
  item('“Shares that had been struck off the exchange were dropped, as prices are hard to get. On the rest, the rule beat the index after costs.”', 'alive', 'tried', 'The rule would have bought some of the shares that were struck off, with heavy losses.'),
  item('“The rule buys shares that fell by 50%. We tested it on all companies that are still listed. After costs, it beat the index by far.”', 'alive', 'costs', 'Many shares that fell by half fell to nil later. They are missing here.'),
  item('“If a day closes above its average, we buy at the opening price of the same day. After costs, the rule beats holding each year.”', 'late', 'costs', 'Whether the day closes above the average is known only in the evening.'),
  item('“We buy at the lowest price of the month in which the trend turned upwards. Costs are counted, and the index is far behind.”', 'late', 'hold', 'Nobody knows on the day that it is the lowest price of the month.'),
  item('“The rule uses the profit of the year to March, and trades on 1 April. After costs, it beats the index by 5%.”', 'late', 'tried', 'Accounts are published weeks later. On 1 April nobody knew the profit.'),
  item('“From 2020 to 2024, the rule gained 11% a year after all costs. This shows that charts work.”', 'hold', 'costs', 'It may have been a rising market. If holders gained 17%, the rule cost them money.'),
  item('“Nine out of ten trades of the rule ended with a gain after costs. No further proof is needed.”', 'hold', 'tried', 'The tenth may have cost more than the nine brought. And nobody is told what holding brought.'),
  item('“One lakh rupees became four lakh in twelve years with our rule, after costs and taxes.”', 'hold', 'costs', 'Four times in twelve years is about 12% a year. Whether this is good depends on what the market did.'),
];

const CLAIMS: Scene[] = [
  { stem: 'A share closes above its 200-day average for the first time in a year. What does a careful chart reader conclude?', correct: 'The fall may be over, but such signals often fail', wrong: [err('The business is worth more than the market pays for it', 'Mixed up direction and value.', 'An average of past prices says nothing on what the business is worth.', true), err('The share is likely to rise for the next 200 days', 'Took the length of the average for a forecast.', 'The 200 days lie in the past.'), err('The share is overbought and should fall back soon', 'Mixed up two tools.', 'Overbought is a word for high figures of an oscillator.')], why: 'A crossing says that the latest price is above the mean of the past. It is a hint on direction, with many false alarms.' },
  { stem: 'The strength index of a share has been above 70 for four weeks, and the price has gone up by 25% in this time. What does this show?', correct: 'In a strong trend, an overbought share can go on rising', wrong: [err('The index must have been worked out over too few days', 'Took 70 for a hard ceiling.', 'The index can take any figure from 0 to 100.', true), err('The index must fall below 30 before the price can rise', 'Made up a rule.', 'No such order exists.'), err('The company has earned far more than its rivals did', 'Read accounts out of prices.', 'The index knows only past prices of this share.')], why: 'The limits of 70 and 30 describe the speed of a move. In a trend they give signals that are far too early.' },
  { stem: 'A trader has left an order to sell if the price falls to ₹ 188, just below a support at ₹ 190. Bad news comes overnight, and the share opens at ₹ 171. At which price is the trader likely to sell?', correct: 'At about ₹ 171, as nobody traded in between', wrong: [err('At ₹ 188, as this price was fixed in the order', 'Took the order for a promise.', 'A sale needs a buyer. None was there at ₹ 188.', true), err('At ₹ 190, as the support holds the price there', 'Trusted the support.', 'Support is a habit of buyers. News can wipe it out.'), err('At the close of yesterday, as the news came later', 'Went back in time.', 'Yesterday’s prices are gone once the news is out.')], why: 'Prices can jump over a level. Such an order limits a loss only roughly.' },
  { stem: 'One analyst finds a share priced far below its estimated value. On the chart, it is in a long fall. How do the two views fit together?', correct: 'One speaks of value, the other of direction, so both may hold', wrong: [err('One of them must be wrong, as they speak of the same share', 'Asked both for the same answer.', 'A price can lie below the value and go on falling for a long time.', true), err('The chart proves that the estimate of the value is too high', 'Gave the chart the last word.', 'A falling price is no proof on the worth of the business.'), err('The estimate proves that the fall will be over within days', 'Gave the estimate the last word.', 'An estimate sets no date.')], why: 'Value and direction are different things. Some investors use both, one for the choice and one for the time.' },
  { stem: 'Four indicators worked out from the same closing prices all point upwards. A trader calls this “four independent proofs”. What is wrong?', correct: 'They share one source, so they largely repeat each other', wrong: [err('Nothing is wrong, as four signals are safer than one', 'Counted signals and not sources.', 'Signals from the same source agree because of the source.', true), err('Indicators from closing prices can never agree at all', 'Went against the story.', 'Here they do agree.'), err('At least five of them have to agree to make a proof', 'Asked for more of the same.', 'A fifth one from the same prices would add as little.')], why: 'A second witness helps only if it saw something else, such as volume, breadth or the accounts.' },
  { stem: 'Of a certain share, about 300 pieces a day are traded. Its chart shows a perfect double bottom. Why is a chart reader careful?', correct: 'One or two orders are enough to draw such a pattern', wrong: [err('A double bottom is read as a sign of falling prices', 'Turned the pattern round.', 'It is read as the end of a fall.', true), err('Charts may be used only for indices and currencies', 'Made the method too narrow.', 'They are used for shares as well, if these are traded often.'), err('A double bottom needs three lows at the same price', 'Mixed up two patterns.', 'Two lows make a double bottom.')], why: 'Patterns are said to show the mood of many traders. Here there are hardly any.' },
  { stem: 'A share climbs above its resistance at ₹ 500 at noon, on thin trading, and closes at ₹ 494. How does a careful chart reader take this?', correct: 'As no breakout yet, since the close is below and volume thin', wrong: [err('As a breakout, since the price has been above ₹ 500 today', 'Took a touch for a break.', 'A break is taken to need a close beyond the line, better still with high volume.', true), err('As the end of the rise, since the share did not hold ₹ 500', 'Read too much into one day.', 'A failed try is not yet a turn. The rise can still go on.'), err('As proof that the resistance has now become a support', 'Changed the roles too early.', 'This is said only after a break.')], why: 'Moves within a day can come from a few orders. Close and volume are asked for as a check.' },
  { stem: 'The index reaches a new high. Its strength index stays clearly below its last peak, and fewer shares than before make new highs. What will a chart reader say?', correct: 'The rise is losing force, so a turn has become more likely', wrong: [err('The rise is confirmed, as a new high is all that counts', 'Looked at the price alone.', 'Speed and breadth both lag behind the price. This is called a divergence.', true), err('The rise is over, and the fall will start the next day', 'Turned a warning into a date.', 'A divergence can last for months before anything happens.'), err('The figures are wrong, as all three have to move alike', 'Asked for agreement.', 'They measure different things. That is why they are compared.')], why: 'A divergence is a warning. It gives no date, and often comes to nothing.' },
  { stem: 'For three months, a share has moved between ₹ 210 and ₹ 225. A trader who follows crossings of a 5-day and a 20-day average has lost money on seven of eight trades. What went wrong?', correct: 'Averages that follow a trend fail if there is no trend', wrong: [err('The averages were too long, as they came too late', 'Looked for the cause in the days.', 'Shorter averages would have crossed still more often in this band.', true), err('The averages have to be exponential in any market', 'Looked for the cause in the kind of average.', 'An exponential average lags as well and crosses as often in a flat market.'), err('The trader had bad luck, and should go on as before', 'Took a known weakness for chance.', 'In sideways markets, false signals are the rule for such averages.')], why: 'In a sideways market, each crossing comes when the small move is nearly over. This is called a whipsaw.' },
  { stem: 'Two chart readers count Elliott waves in the same index. One sees the start of wave 3, the other the start of wave C. What does this tell you about the method?', correct: 'It leaves so much room that it is hard to prove wrong', wrong: [err('One of them has not learned the rules of the count', 'Put it down to a lack of skill.', 'The rules allow more than one count, as each wave is made of smaller ones.', true), err('Both see the same, as wave 3 and wave C go one way', 'Mixed up the parts of the count.', 'In a rising market, wave 3 goes up and wave C goes down.'), err('The index is not suited, as waves need single shares', 'Turned the use round.', 'The count was made for the market as a whole.')], why: 'After the event, a fitting count can nearly always be found. A method that fits every outcome foretells none.' },
  { stem: 'The number of puts for each call has reached its highest level in three years. Why do some chart readers take this as a hopeful sign?', correct: 'Those who feared a fall have mostly acted on it by now', wrong: [err('Puts gain in value when the prices of shares go up', 'Turned the put round.', 'A put gains when the price falls.', true), err('Many puts force the companies to pay more dividends', 'Made up a link.', 'Options between traders do not touch the company.'), err('Calls are cheaper then, so firms can raise more cash', 'Made up a link.', 'Options on listed shares bring the company no money.')], why: 'If nearly all are fearful, few are left to sell. It is a rule of thumb, and fear can grow further.' },
  { stem: 'A newsletter shows 12 charts on which a “golden” pattern was followed by a large rise. What should a reader ask first?', correct: 'How often the pattern was seen and no rise followed', wrong: [err('Whether the 12 rises were larger than 20% each', 'Looked at the size of the chosen cases.', 'Large or small, they were picked because they rose.', true), err('Whether the charts were drawn with candles or lines', 'Looked at the drawing.', 'The kind of chart does not change what followed.'), err('Whether the 12 companies come from different trades', 'Looked at the spread of the chosen cases.', 'Even in 12 trades, they were picked after the event.')], why: 'Chosen examples prove nothing. The failures belong to the count as well, and so does what shares did without the pattern.' },
];

export const wordTemplates: Template[] = [
  matchTemplate({ id: 'V18.match-the-term', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Begin with the term that you know best.'] }),
  tfTemplate({ id: 'V18.tf-basis-of-charts', conceptId: 'c1', difficulty: 'medium', facts: BASIS, hints: ['What do chart readers assume, and what follows from it?'] }),
  classifyTemplate({ id: 'V18.tide-wave-or-ripple', conceptId: 'c2', difficulty: 'easy', cats: MOVES, items: SEAS, ask: 'What is this in Dow theory?', hints: ['How long does it last, and does it run with the main direction or against it?'] }),
  factTemplate({ id: 'V18.true-of-dow-theory', conceptId: 'c2', difficulty: 'medium', about: 'Dow theory and trends', facts: DOW, hints: ['Draw a rise with two pauses and test each statement on it.'] }),
  classifyTemplate({ id: 'V18.which-chart', conceptId: 'c3', difficulty: 'easy', cats: CHARTS, items: PAPERS, ask: 'Which kind of chart is this?', hints: ['Which prices of the day can be seen? Is there a scale of time?'] }),
  classifyTemplate({ id: 'V18.what-the-chart-reader-says', conceptId: 'c3', difficulty: 'medium', cats: READINGS, items: SIGNALS, ask: 'What will a chart reader say?', hints: ['What was the trend before? Did the price break out with the trend or against it?'] }),
  classifyTemplate({ id: 'V18.name-the-pattern', conceptId: 'c4', difficulty: 'medium', cats: SHAPES, items: FORMS, ask: 'Which pattern is this?', hints: ['Sketch the highs and the lows in a row.'] }),
  factTemplate({ id: 'V18.true-of-patterns-and-waves', conceptId: 'c4', difficulty: 'medium', about: 'price patterns and Elliott waves', facts: WAVES, hints: ['Sketch five waves up and three back.'] }),
  sceneTemplate({ id: 'V18.what-the-signal-means', conceptId: 'c1', difficulty: 'complex', scenes: CLAIMS, hints: ['What does the figure really measure?'] }),
  classifyTemplate({ id: 'V18.kind-of-indicator', conceptId: 'c7', difficulty: 'easy', cats: TOOLS, items: INSTRUMENTS.map((i) => ({ ...i, text: `A chart reader looks at this figure: ${i.text.charAt(0).toLowerCase()}${i.text.slice(1)}.` })), ask: 'What kind of indicator is it?', hints: ['Does it smooth a price, measure speed, count shares, or show what traders expect?'] }),
  statementsTemplate({ id: 'V18.three-statements-on-indicators', conceptId: 'c7', difficulty: 'complex', about: 'indicators of technical analysis', facts: CROWD, hints: ['Go back to how each figure is worked out.'] }),
  statementsTemplate({ id: 'V18.three-statements-on-evidence', conceptId: 'c8', difficulty: 'complex', about: 'the evidence for chart rules', facts: EVIDENCE, hints: ['What would a fair test look like?'] }),
  classifyTemplate({ id: 'V18.flaw-in-the-test', conceptId: 'c8', difficulty: 'complex', cats: FLAWS, items: TESTS.map((r) => ({ ...r, text: `A report on a trading rule says:\n\n${r.text}` })), ask: 'What is the main fault of this test?', hints: ['Go through costs, choice of the rule, choice of the shares, timing, and yardstick.'] }),
].map((t) => twoMarks(t as Template));
