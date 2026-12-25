/** V18 templates on signals: the target of a pattern (c4), a candle (c3), strength index, stochastic and relative strength (c6), volume and breadth (c7). */
import { breadthLine, measuredTarget, onBalanceVolume, relativeChange, risesAndFalls, smoothed, stochastic, strengthIndex } from '@/engine/investment/technical';
import type { Template } from '../api';
import { PLAIN, POINTS, RUPEES, at, column, computedTextTemplate, daysTable, dec, err, figureTemplate, grab, keyed, pickListed, rupees, sum, tidy, twoMarks, walk } from './V18.shared';

// ---------------------------------------------------------------- c4 and c3

const target = figureTemplate({
  id: 'V18.target-of-the-pattern',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const c = pickListed(rng);
    const neck = rng.step(240, 700, 5);
    const height = rng.step(30, 90, 5);
    const head = neck + height;
    const shoulder = neck + rng.step(10, height - 15, 5);
    const other = shoulder + rng.pick([-5, 5]);
    const close = neck - rng.pick([3, 4, 6, 8]);
    return {
      text: `The chart of ${c.firm} shows a head-and-shoulders top. The left shoulder peaked at ${rupees(shoulder)}, the head at ${rupees(head)} and the right shoulder at ${rupees(other)}. The neckline is level at ${rupees(neck)}. Today the share closes at ${rupees(close)}, below the neckline and with high volume. To which price is it said to fall, by the usual measuring rule?`,
      hints: ['How high does the head stand above the neckline?'],
      working: [
        { title: 'Height', text: `${rupees(head)} − ${rupees(neck)} = ${rupees(height)}` },
        { title: 'Target', text: `${rupees(neck)} − ${rupees(height)} = ${rupees(measuredTarget(head, neck))}` },
      ],
      explanation: 'The rule carries the height of the pattern downwards from the neckline. It is a habit of chart readers, and no law: many breaks turn round before the target, and some go far beyond it.',
      answer: measuredTarget(head, neck),
      errors: keyed(rng, [
        err(close - height, 'Measured from today’s close.', 'The height is taken off the neckline.'),
        err(neck - (shoulder - neck), 'Took the height of the left shoulder.', 'The head gives the height of the pattern.'),
        err(neck + (neck - height - neck) / 2, 'Went only half of the way.', 'The full height is carried down.'),
        err(neck - (head - other), 'Took the gap between head and right shoulder.', 'The height is measured from the head to the neckline.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check: (q) => 2 * grab(q, /level at ₹ ([\d,]+)/) - grab(q, /head at ₹ ([\d,]+)/),
});

interface Candle { open: number; high: number; low: number; close: number }
const describe = (c: Candle): string => `${c.close > c.open ? 'Light' : 'Dark'} body from ${rupees(Math.min(c.open, c.close))} to ${rupees(Math.max(c.open, c.close))}, upper shadow of ${rupees(c.high - Math.max(c.open, c.close))}, lower shadow of ${rupees(Math.min(c.open, c.close) - c.low)}`;
const candle = computedTextTemplate({
  id: 'V18.read-the-candle',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const c = pickListed(rng);
    const low = rng.int(180, 640);
    const lower = low + rng.int(2, 14);
    const upper = lower + rng.int(6, 24);
    const high = upper + rng.int(2, 14);
    const up = rng.bool();
    const day: Candle = { open: up ? lower : upper, close: up ? upper : lower, high, low };
    if (high - upper === lower - low) return null;
    const colour = (x: string) => (x.startsWith('Light') ? x.replace('Light', 'Dark') : x.replace('Dark', 'Light'));
    const right = describe(day);
    const swapped = `${up ? 'Light' : 'Dark'} body from ${rupees(lower)} to ${rupees(upper)}, upper shadow of ${rupees(lower - low)}, lower shadow of ${rupees(high - upper)}`;
    const wrongColour = { mistake: 'Took the colour the wrong way round.', why: 'The body is light if the share closes above its opening price, and dark if it closes below.' };
    const wrongShadow = { mistake: 'Exchanged the two shadows.', why: 'The upper shadow reaches from the body to the highest price, the lower one down to the lowest.' };
    const main = rng.bool();
    return {
      text: `On one day, the share of ${c.firm} opens at ${rupees(day.open)}. Its highest price is ${rupees(high)}, its lowest ${rupees(low)}, and it closes at ${rupees(day.close)}. How does the candle of this day look?`,
      conventions: ['A light body stands for a day that closes above its opening price.'],
      hints: ['The body lies between the opening and the closing price.'],
      working: [
        { title: 'Body', text: `From ${rupees(lower)} to ${rupees(upper)}; the close lies ${up ? 'above' : 'below'} the opening price` },
        { title: 'Upper shadow', text: `${rupees(high)} − ${rupees(upper)} = ${rupees(high - upper)}` },
        { title: 'Lower shadow', text: `${rupees(lower)} − ${rupees(low)} = ${rupees(lower - low)}` },
      ],
      explanation: 'One candle holds four prices of a day: open, high, low and close. A line chart would show the close alone.',
      correct: right,
      errors: [
        err(colour(right), wrongColour.mistake, wrongColour.why, main ? true : undefined),
        err(swapped, wrongShadow.mistake, wrongShadow.why, main ? undefined : true),
        err(colour(swapped), `${wrongColour.mistake} The shadows are exchanged as well.`, `${wrongColour.why} ${wrongShadow.why}`),
      ],
    };
  },
  check: (q) => describe({ open: grab(q, /opens at ₹ ([\d,]+)/), high: grab(q, /highest price is ₹ ([\d,]+)/), low: grab(q, /lowest ₹ ([\d,]+)/), close: grab(q, /closes at ₹ ([\d,]+)/) }),
});

// ---------------------------------------------------------------- c6

const strength = figureTemplate({
  id: 'V18.strength-index-from-closes',
  conceptId: 'c6',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const c = pickListed(rng);
    const p = walk(rng, rng.step(200, 600, 5), 8, 9, rng.pick([-3, -2, 2, 3]));
    const { rises, falls } = risesAndFalls(p);
    const ups = p.slice(1).filter((x, i) => x > at(p, i)).length;
    if (falls < 4 || rises < 4 || Math.abs(rises - falls) < 4 || p.slice(1).some((x, i) => x === at(p, i))) return null;
    const answer = strengthIndex(rises / 7, falls / 7);
    return {
      text: `The table shows eight closing prices of ${c.firm}, and so seven daily changes. What is the relative strength index over these 7 days?`,
      tables: [daysTable([['Closing price (₹)', p]])],
      conventions: ['Use simple averages of the gains and of the losses over all 7 days. Index = 100 − 100 ÷ (1 + average gain ÷ average loss).'],
      hints: ['Add up all rises, then all falls. Both are divided by 7.'],
      working: [
        { title: 'Rises and falls', text: `Sum of rises ${rupees(rises)}, sum of falls ${rupees(falls)}` },
        { title: 'Average gain ÷ average loss', text: `(${rises} ÷ 7) ÷ (${falls} ÷ 7) = ${dec(rises / falls, 3)}` },
        { title: 'Index', text: `100 − 100 ÷ ${dec(1 + rises / falls, 3)} = ${dec(answer, 1)}` },
      ],
      explanation: `With averages over the same days, the index is simply rises ÷ (rises + falls): ${rises} ÷ ${rises + falls}. Chart readers call a share overbought above 70 and oversold below 30. In a strong trend, the index can stay there for weeks.`,
      answer,
      errors: keyed(rng, [
        err(100 - answer, 'Put the falls where the rises belong.', 'The index is high if the rises outweigh the falls.'),
        err((ups / 7) * 100, 'Counted the days with a rise.', 'The size of the moves counts, and not only their number.'),
        err(strengthIndex(rises / ups, falls / (7 - ups)), 'Divided the rises by the days with a rise, and the falls by the days with a fall.', 'Both sums are divided by all 7 days.'),
        err((rises / falls) * 100, 'Gave gain ÷ loss in per cent.', 'The index lies between 0 and 100. One step is missing.'),
        err(50 + rises - falls, 'Added the net change to 50.', 'The index is a share of rises in all moves.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.5 && e.value > 0 && e.value < 200), 3),
    };
  },
  check(q) {
    const p = column(q, 1);
    const all = sum(p.slice(1).map((x, i) => Math.abs(x - at(p, i))));
    return (((all + at(p, 7) - at(p, 0)) / 2) / all) * 100;
  },
});

const carried = figureTemplate({
  id: 'V18.strength-index-carried-on',
  conceptId: 'c6',
  difficulty: 'complex',
  format: POINTS,
  build(rng) {
    const c = pickListed(rng);
    const [g, l] = [rng.step(1.4, 4.2, 0.2), rng.step(1.4, 4.2, 0.2)].map(tidy) as [number, number];
    const up = rng.bool();
    const move = rng.int(6, 24);
    const close = rng.step(200, 700, 5);
    const [g1, l1] = [smoothed(g, up ? move : 0, 14), smoothed(l, up ? 0 : move, 14)];
    const answer = strengthIndex(g1, l1);
    const old = strengthIndex(g, l);
    const plain = strengthIndex((g + (up ? move : 0)) / 2, (l + (up ? 0 : move)) / 2);
    if (Math.abs(answer - 50) < 2) return null;
    return {
      text: `Up to yesterday, the 14-day average gain of ${c.firm} was ₹ ${dec(g, 2)} and its average loss ₹ ${dec(l, 2)}. Yesterday the share closed at ${rupees(close)}, today it closes at ${rupees(close + (up ? move : -move))}. What is the relative strength index today, with smoothed averages?`,
      conventions: ['New average = (13 × old average + today’s gain or loss) ÷ 14. On a day with a gain, today’s loss is nil, and the other way round.', 'Index = 100 − 100 ÷ (1 + average gain ÷ average loss).'],
      hints: ['Both averages change today, though only one of them gets a new figure.'],
      working: [
        { title: 'Average gain', text: `(13 × ${dec(g, 2)} + ${up ? move : 0}) ÷ 14 = ${dec(g1, 3)}` },
        { title: 'Average loss', text: `(13 × ${dec(l, 2)} + ${up ? 0 : move}) ÷ 14 = ${dec(l1, 3)}` },
        { title: 'Index', text: `100 × ${dec(g1, 3)} ÷ (${dec(g1, 3)} + ${dec(l1, 3)}) = ${dec(answer, 1)}` },
      ],
      explanation: `Yesterday the index stood at ${dec(old, 1)}. A single day moves it by ${dec(Math.abs(answer - old), 1)} points, as 13 parts of 14 come from the past. This keeps it from jumping about.`,
      answer,
      errors: keyed(rng, [
        err(strengthIndex(up ? g1 : g, up ? l : l1), `Left the average ${up ? 'loss' : 'gain'} as it was.`, 'A day without one also counts, with nil. The average shrinks.'),
        err(old, 'Gave the index of yesterday.', 'Today’s move has to be worked in.'),
        err(strengthIndex(smoothed(g, up ? 0 : move, 14), smoothed(l, up ? move : 0, 14)), 'Put today’s move on the wrong side.', `The share ${up ? 'rose' : 'fell'} today.`),
        err(plain, 'Took the middle of the old average and today’s move.', 'The old average counts 13 times.'),
        err(100 - answer, 'Put the loss where the gain belongs.', 'The index is high if gains outweigh losses.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.4), 3),
    };
  },
  check(q) {
    const [g, l] = [grab(q, /average gain of [^₹]+₹ ([\d.]+)/), grab(q, /average loss ₹ ([\d.]+)/)];
    const d = grab(q, /today it closes at ₹ ([\d,]+)/) - grab(q, /Yesterday the share closed at ₹ ([\d,]+)/);
    const [a, b] = [13 * g + Math.max(d, 0), 13 * l + Math.max(-d, 0)];
    return (a / (a + b)) * 100;
  },
});

const place = figureTemplate({
  id: 'V18.stochastic-of-five-days',
  conceptId: 'c6',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const c = pickListed(rng);
    const close = walk(rng, rng.step(200, 600, 5), 5, 12, rng.pick([-5, 5, 0]));
    const high = close.map((x) => x + rng.int(2, 9));
    const low = close.map((x) => x - rng.int(2, 9));
    const [H, L, C] = [Math.max(...high), Math.min(...low), at(close, 4)];
    if (H === at(high, 4) && L === at(low, 4)) return null;
    const answer = stochastic(C, high, low);
    const slips = [
      err(100 - answer, 'Measured down from the highest price.', 'The figure shows how far the close stands above the lowest price.'),
      err(stochastic(C, [at(high, 4)], [at(low, 4)]), 'Used the range of day 5 alone.', 'The range covers the highest and the lowest price of all five days.'),
      err(stochastic(C, close, close), 'Took the range of the closing prices.', 'The range goes from the lowest low to the highest high.'),
      err((C / H) * 100, 'Divided the close by the highest price.', 'The lowest price has to come off both.'),
      err(stochastic(at(close, 3), high, low), 'Used the close of day 4.', 'The latest close counts.'),
    ].filter((e) => e.value > 0.5 && e.value < 99.6 && Math.abs(e.value - answer) > 0.5);
    if (slips.length < 3 || answer < 5 || answer > 95) return null;
    return {
      text: `The table shows five days of trading in ${c.firm}. What is the stochastic figure %K on day 5, over these 5 days?`,
      tables: [daysTable([['Highest price (₹)', high], ['Lowest price (₹)', low], ['Closing price (₹)', close]])],
      conventions: ['%K = (latest close − lowest price of the period) ÷ (highest − lowest price of the period) × 100.'],
      hints: ['Find the highest and the lowest price of all five days first.'],
      working: [
        { title: 'Range', text: `From ${rupees(L)} to ${rupees(H)}: ${rupees(H - L)}` },
        { title: '%K', text: `(${C} − ${L}) ÷ ${H - L} × 100 = ${dec(answer, 1)}` },
      ],
      explanation: `The close stands ${dec(answer, 0)}% of the way up the range of the five days. The line %D is an average of %K over three days. Chart readers look at where the two lines cross.`,
      answer,
      errors: keyed(rng, slips, 3),
    };
  },
  check(q) {
    const [h, l, c] = [column(q, 1), column(q, 2), column(q, 3)];
    const [top, floor] = [h.reduce((a, b) => (b > a ? b : a)), l.reduce((a, b) => (b < a ? b : a))];
    return ((at(c, 4) - floor) * 100) / (top - floor);
  },
});

const word = (x: number): string => `It ${x > 0 ? 'rose' : 'fell'} by ${dec(Math.abs(x), 1)}%`;
const relative = computedTextTemplate({
  id: 'V18.strength-against-the-index',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const c = pickListed(rng);
    const [share, index] = [rng.pick([-25, -20, -15, -10, -5, 5, 10, 15, 20, 26, 32]), rng.pick([-20, -12, -10, -8, 5, 8, 10, 12, 20, 25])];
    const answer = relativeChange(share, index);
    const slips = [
      err(word(share - index), 'Took one percentage off the other.', 'The ratio is a quotient, so its two factors are divided.', true),
      err(word(share), 'Looked at the price alone.', 'Relative strength measures the share in units of the index.'),
      err(word(-(share - index)), 'Took the share off the index.', 'The price of the share stands on top of the ratio.'),
      err(word(relativeChange(index, share)), 'Divided the index by the share.', 'The price of the share stands on top of the ratio.'),
      err(word(share + index), 'Added the two changes.', 'The index is divided out, and not added.'),
    ].filter((e, i, all) => e.value !== word(answer) && !e.value.includes(' 0.0%') && all.findIndex((x) => x.value === e.value) === i);
    if (Math.abs(answer) < 1.5 || slips.length < 3 || slips[0]?.key !== true) return null;
    const say = (x: number) => `${x > 0 ? 'rose' : 'fell'} by ${Math.abs(x)}%`;
    const start = rng.step(200, 600, 20);
    return {
      text: `Relative strength is the price of a share divided by an index of the market. In a quarter, the share of ${c.firm} ${say(share)} from ${rupees(start)}, and the index ${say(index)}. What happened to the relative strength of the share?`,
      conventions: ['Rates in the options are rounded to one decimal place.'],
      hints: ['Put both at 100 at the start of the quarter. Where does each one stand at the end?'],
      working: [
        { title: 'End of the quarter', text: `Share ${100 + share}, index ${100 + index}, both from 100` },
        { title: 'Ratio', text: `${100 + share} ÷ ${100 + index} = ${dec((100 + share) / (100 + index), 3)}, so ${dec(Math.abs(answer), 1)}% ${answer > 0 ? 'up' : 'down'}` },
      ],
      explanation: `${share < 0 && answer > 0 ? 'The share fell, but less than the market. Its relative strength rose.' : share > 0 && answer < 0 ? 'The share rose, but less than the market. Its relative strength fell.' : 'The share did not move like the market, and the ratio shows by how much.'} This ratio is not the relative strength index, which compares a share only with its own past.`,
      correct: word(answer),
      errors: [slips[0] as (typeof slips)[number], ...rng.shuffle(slips.slice(1)).slice(0, 2)],
    };
  },
  check(q) {
    const [s, i] = [...q.prompt.text.matchAll(/(rose|fell) by (\d+)%/g)].map((m) => 1 + ((m[1] === 'rose' ? 1 : -1) * Number(m[2])) / 100) as [number, number];
    return word((s / i - 1) * 100);
  },
});

// ---------------------------------------------------------------- c7

const balance = figureTemplate({
  id: 'V18.on-balance-volume',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PLAIN,
  build(rng) {
    const c = pickListed(rng);
    const start = rng.step(20_000, 60_000, 1000);
    const p = walk(rng, rng.step(200, 600, 5), 6, 9, rng.pick([-2, 2]));
    const flat = rng.int(2, 4);
    const closes = p.map((x, i) => (i > flat ? x + at(p, flat - 1) - at(p, flat) : i === flat ? at(p, flat - 1) : x));
    const v = closes.map(() => rng.step(2000, 12_000, 500));
    const answer = onBalanceVolume(start, closes, v);
    const m = closes.slice(1).map((x, i) => Math.sign(x - at(closes, i)));
    if (m.filter((x) => x > 0).length < 1 || m.filter((x) => x < 0).length < 1 || m.filter((x) => x === 0).length !== 1 || answer < 5000 || answer === start) return null;
    const signed = m.map((x, i) => x * at(v, i + 1));
    return {
      text: `At the close of day 1, the on-balance volume of ${c.firm} stands at ${start.toLocaleString('en-IN')} shares. What is it at the close of day 6?`,
      tables: [daysTable([['Closing price (₹)', closes], ['Shares traded', v]])],
      conventions: ['The volume of a day is added if the share closes higher than on the day before, taken off if it closes lower, and left out if the close is the same.'],
      hints: ['Start with day 2. Compare its close with that of day 1.'],
      working: [
        { title: 'Days 2 to 6', text: signed.map((x) => (x === 0 ? 'no change' : `${x < 0 ? '−' : '+'} ${Math.abs(x).toLocaleString('en-IN')}`)).join(', ') },
        { title: 'Total', text: `${start.toLocaleString('en-IN')} ${answer < start ? '−' : '+'} ${Math.abs(answer - start).toLocaleString('en-IN')} = ${answer.toLocaleString('en-IN')}` },
      ],
      explanation: 'Only the direction of the line matters, not its level, since the starting point is chosen freely. If the price rises while the line falls, chart readers say that volume does not confirm the rise.',
      answer,
      errors: keyed(rng, [
        err(answer + at(v, flat), 'Added the volume of the day without a change.', 'That day is left out.'),
        err(answer + at(v, 0), 'Added the volume of day 1 as well.', 'The starting figure is that of the close of day 1.'),
        err(2 * start - answer, 'Took rises off and added falls.', 'Volume is added on a day with a higher close.'),
        err(start + sum(v.slice(1)), 'Added up all volumes.', 'Days with a lower close are taken off.'),
        err(answer - at(v, flat), 'Took off the volume of the day without a change.', 'That day is left out.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [p, v] = [column(q, 1), column(q, 2)];
    let x = grab(q, /stands at ([\d,]+) shares/);
    for (let i = 1; i < p.length; i++) x += at(p, i) > at(p, i - 1) ? at(v, i) : at(p, i) < at(p, i - 1) ? -at(v, i) : 0;
    return x;
  },
});

const reads = (line: number, index: number): string => {
  const say = `The line ${line > 0 ? 'rises' : 'falls'} by ${Math.abs(line).toLocaleString('en-IN')}`;
  return `${say}, so breadth ${line > 0 === index > 0 ? 'confirms' : 'does not confirm'} the index`;
};
const breadth = computedTextTemplate({
  id: 'V18.breadth-against-the-index',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const total = rng.step(1800, 2600, 100);
    const lean = rng.pick([-1, 1]);
    const days = [0, 1, 2, 3].map((i) => {
      const same = rng.step(60, 160, 10);
      const gap = rng.step(40, 420, 20) * (i === 1 ? -lean : lean);
      const up = Math.round((total - same + gap) / 2);
      return { up, down: total - same - up, same };
    });
    const index = [rng.step(18_000, 24_000, 50)];
    const way = rng.pick([-1, 1]);
    for (let i = 0; i < 4; i++) index.push(at(index, i) + (i === 2 ? -way : way) * rng.step(40, 160, 10));
    const line = breadthLine(0, days.map((d) => d.up), days.map((d) => d.down));
    const move = at(index, 4) - at(index, 0);
    const last = at(days, 3).up - at(days, 3).down;
    const withSame = line + sum(days.map((d) => d.same));
    if (Math.abs(line) < 100 || Math.sign(move) !== way || Math.abs(move) < 80 || Math.sign(line) !== lean || last === line) return null;
    const right = reads(line, move);
    const flipWord = (s: string) => (s.includes('does not confirm') ? s.replace('does not confirm', 'confirms') : s.replace('confirms', 'does not confirm'));
    const main = rng.int(0, 1);
    const errors = [
      err(flipWord(right), 'Found the line, but read it the wrong way.', `The line and the index move in ${line > 0 === move > 0 ? 'the same direction. That is what is meant by confirming' : 'opposite directions. The index is then carried by few shares'}.`, main === 0 ? true : undefined),
      err(reads(-line, move), 'Took the rising shares off the falling ones.', 'The line adds rising shares less falling ones.', main === 1 ? true : undefined),
      err(rng.bool() ? reads(last, move) : reads(withSame, move), 'Did not add up the four days in the right way.', 'Add rising less falling shares of all four days. Shares without a change play no part.'),
    ];
    if (new Set([right, ...errors.map((e) => e.value)]).size < 4) return null;
    return {
      text: `The table shows how many shares rose, fell or did not change on an exchange on four days, and the index at the close. On the day before, the index closed at ${at(index, 0).toLocaleString('en-IN')}. How does the advance–decline line move over the four days, and what do chart readers say?`,
      tables: [daysTable([['Shares that rose', days.map((d) => d.up)], ['Shares that fell', days.map((d) => d.down)], ['No change', days.map((d) => d.same)], ['Index', index.slice(1)]])],
      conventions: ['The line adds, day by day, the shares that rose less those that fell.'],
      hints: ['Work out the balance of each day, then add the four up. Then compare with the index.'],
      working: [
        { title: 'Balances', text: days.map((d) => `${d.up - d.down < 0 ? '−' : ''}${Math.abs(d.up - d.down)}`).join(', ') },
        { title: 'Line', text: `Total: ${line < 0 ? '−' : ''}${Math.abs(line).toLocaleString('en-IN')}` },
        { title: 'Index', text: `From ${at(index, 0).toLocaleString('en-IN')} to ${at(index, 4).toLocaleString('en-IN')}: ${move > 0 ? 'up' : 'down'}` },
      ],
      explanation: line > 0 === move > 0 ? 'Line and index move the same way. Most shares take part in the move, which chart readers take as a sign of strength.' : `The index ${move > 0 ? 'rises, though more shares fall than rise. A few large companies carry it' : 'falls, though more shares rise than fall. A few large companies pull it down'}. Chart readers take this as a warning that the move may not last. It is a hint, and not a proof.`,
      correct: right,
      errors,
    };
  },
  check(q) {
    const [u, d, , x] = [column(q, 1), column(q, 2), column(q, 3), column(q, 4)] as [number[], number[], number[], number[]];
    return reads(sum(u.map((v, i) => v - at(d, i))), at(x, 3) - grab(q, /closed at ([\d,]+)/));
  },
});

export const signalTemplates: Template[] = [target, candle, strength, carried, place, relative, balance, breadth].map((t) => twoMarks(t as Template));
