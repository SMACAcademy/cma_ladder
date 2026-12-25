/** V22 templates on price changes: by modified duration (c2) and with convexity (c3). */
import { bondPrice } from '@/engine/investment/bonds';
import { changeOf, effectiveDuration, modified } from '@/engine/investment/duration';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  BASIS, FACE, NUMBERS, PAISE, PERCENT, POINTS, RUPEES, at, columnOf, dec, err, figureTemplate, grab, keyed, near, p2, paise, percents, pickBuyer, pickIssuer, rupees, sumOf, twoMarks, valuedFlows,
} from './V22.shared';

const plain = (x: number): string => rupees(x).replace('₹ ', '');

// ---------------------------------------------------------------- c2

const newPrice = figureTemplate({
  id: 'V22.price-after-a-small-move-of-the-yield',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const d = rng.int(32, 88) / 10;
    const y = rng.int(7, 12);
    const price = rng.int(82, 118) * 10;
    const bp = rng.pick([20, 25, 30, 40, 50]) * rng.pick([-1, 1]);
    const m = modified(d, y);
    const change = (price * changeOf(m, bp / 100)) / 100;
    const up = bp > 0;
    return {
      text: `A bond of ${pickIssuer(rng)} costs ${rupees(price)}. Its yield to maturity is ${y}% a year and its Macaulay duration ${dec(d, 1)} years. The yield ${up ? 'rises' : 'falls'} at once by ${Math.abs(bp)} basis points. What will the bond cost, by its duration?`,
      conventions: ['The yield is compounded once a year.', BASIS, 'Leave out convexity.'],
      hints: ['Turn the duration into a modified duration first.', 'In which direction does the price go?'],
      working: [
        { title: 'Modified duration', text: `${dec(d, 1)} ÷ ${dec(1 + y / 100, 2)} = ${dec(m, 4)}` },
        { title: 'Change', text: `${dec(m, 4)} × ${dec(Math.abs(bp) / 100, 2)}% = ${dec(Math.abs(changeOf(m, bp / 100)), 3)}% of ${rupees(price)} = ${paise(Math.abs(change))}` },
        { title: 'New price', text: `${rupees(price)} ${up ? '−' : '+'} ${paise(Math.abs(change))} = ${paise(price + change)}` },
      ],
      explanation: `The modified duration says by how many per cent the price moves if the yield moves by one percentage point. Price and yield go in opposite ways.`,
      answer: price + change,
      errors: keyed(rng, [
        err(price - change, 'Moved the price the wrong way.', `When the yield ${up ? 'rises, the price falls' : 'falls, the price rises'}.`),
        err(price * (1 - bp / 10_000), 'Moved the price by as much as the yield.', 'The price reacts several times as strongly, by its duration.'),
        err(price * (1 - (d * bp) / 10_000), 'Used the Macaulay duration as it is.', 'Divide it by 1 + yield first.'),
        err(price * (1 - ((d * (1 + y / 100)) * bp) / 10_000), 'Multiplied by 1 + yield.', 'The modified duration is the smaller one of the two.'),
        err(price * (1 - (m * bp) / 1000), 'Took one basis point for 0.1%.', 'It is 0.01%.'),
      ], 2),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [price, y, d, bp] = [grab(q, /costs ₹ ([\d,]+\d)\./), percents(q)[0] as number, grab(q, /duration ([\d.]+) years/), grab(q, /by (\d+) basis/) * (t.includes('yield rises') ? 1 : -1)];
    return price - (price * d * bp) / (100 * (100 + y));
  },
});

const holdingLoss = figureTemplate({
  id: 'V22.loss-of-a-holding-with-half-yearly-yields',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = rng.int(35, 92) / 10;
    const y = rng.pick([8, 10, 12, 14]);
    const worth = rng.int(20, 95) * 1_00_000;
    const bp = rng.pick([20, 25, 30, 40, 50, 60]);
    const m = modified(d, y, 2);
    const answer = near((worth * m * bp) / 10_000);
    return {
      text: `${pickIssuer(rng)} holds Government bonds with a market value of ${rupees(worth)}. Their Macaulay duration is ${dec(d, 1)} years, and they yield ${y}% a year, compounded half-yearly. About how much would the holding lose if the yield rose at once by ${bp} basis points?`,
      conventions: [BASIS, 'Leave out convexity. Round the answer to the nearest rupee.'],
      hints: ['How much is the yield for one period of compounding?'],
      working: [
        { title: 'Modified duration', text: `${dec(d, 1)} ÷ (1 + ${dec(y / 200, 2)}) = ${dec(m, 5)}` },
        { title: 'Loss', text: `${rupees(worth)} × ${dec(m, 5)} × ${dec(bp / 100, 2)}% = ${rupees(answer)}` },
      ],
      explanation: `With half-yearly compounding, the duration in years is divided by 1 + half the yearly yield. The true loss would be a little smaller, as the curve of price against yield bends.`,
      answer,
      errors: keyed(rng, [
        err((worth * d * bp) / 10_000 / (1 + y / 100), `Divided by ${dec(1 + y / 100, 2)}.`, `The yield is compounded half-yearly, so one period brings ${y / 2}%.`),
        err((worth * d * bp) / 10_000, 'Used the Macaulay duration as it is.', `Divide it by ${dec(1 + y / 200, 2)} first.`),
        err(answer / 2, 'Halved the duration.', 'It is given in years, and the move of the yield is a yearly figure too.'),
        err((worth * bp) / 10_000, 'Took the move of the yield for the loss.', 'It has to be multiplied by the modified duration.'),
        err((worth * d * bp * (1 + y / 200)) / 10_000, 'Multiplied by 1 + half the yield.', 'The modified duration is smaller than the Macaulay duration.'),
      ], 4),
    };
  },
  check: (q) => near((grab(q, /value of ₹ ([\d,]+\d)/) * grab(q, /duration is ([\d.]+) years/) * grab(q, /by (\d+) basis/)) / (100 * (100 + (percents(q)[0] as number) / 2))),
});

const moveBehind = figureTemplate({
  id: 'V22.move-of-the-yield-behind-a-new-price',
  conceptId: 'c2',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const d = rng.int(30, 85) / 10;
    const y = rng.int(7, 12);
    const price = rng.int(85, 115) * 10;
    const m = modified(d, y);
    const change = rng.pick([-1, 1]) * near((price * m * rng.int(32, 85)) / 10_000);
    const pct = (Math.abs(change) / price) * 100;
    const exact = (pct / m) * 100;
    const answer = near(exact);
    if (Math.abs(change) < 6 || Math.abs(exact - Math.floor(exact) - 0.5) < 0.05) return null;
    const fell = change < 0;
    return {
      text: `The price of a bond has gone from ${rupees(price)} to ${rupees(price + change)} within a day. Before that, its yield to maturity was ${y}% a year and its Macaulay duration ${dec(d, 1)} years. By about how many basis points has the yield ${fell ? 'risen' : 'fallen'}?`,
      conventions: ['The yield is compounded once a year.', BASIS, 'Leave out convexity. Round to whole basis points.'],
      hints: ['By how many per cent has the price changed?', 'One percentage point of yield moves the price by the modified duration, in per cent.'],
      working: [
        { title: 'Change of the price', text: `${Math.abs(change)} ÷ ${plain(price)} = ${dec(pct, 3)}%` },
        { title: 'Modified duration', text: `${dec(d, 1)} ÷ ${dec(1 + y / 100, 2)} = ${dec(m, 3)}` },
        { title: 'Move of the yield', text: `${dec(pct, 3)}% ÷ ${dec(m, 3)} = ${dec(exact / 100, 3)}%, or ${answer} basis points` },
      ],
      explanation: `The price has ${fell ? 'fallen, so the yield has risen' : 'risen, so the yield has fallen'}. The longer the duration, the smaller the move of the yield that explains a given change.`,
      answer,
      errors: keyed(rng, [
        err((pct / d) * 100, 'Divided by the Macaulay duration.', 'Use the modified duration, which is smaller by the factor 1 + yield.'),
        err(pct * 100, 'Took the change of the price for the change of the yield.', 'The price reacts several times as strongly.'),
        err((Math.abs(change) / FACE / m) * 10_000, 'Related the change to the face value.', `The change is a part of the price of ${rupees(price)}.`),
        err(((pct / d) * 100) / (1 + y / 100), 'Divided by 1 + yield a second time.', 'The modified duration goes below the line, so 1 + yield multiplies.'),
      ], 1),
    };
  },
  check(q) {
    const [p, d] = [grab(q, /from ₹ ([\d,]+\d) to/), grab(q, /duration ([\d.]+) years/)];
    return near((Math.abs(p - grab(q, /to ₹ ([\d,]+\d) within/)) * (100 + (percents(q)[0] as number)) * 100) / (p * d));
  },
});

const fromPrices = figureTemplate({
  id: 'V22.duration-from-three-prices',
  conceptId: 'c2',
  difficulty: 'complex',
  format: NUMBERS,
  build(rng) {
    const n = rng.int(6, 14);
    const c = rng.int(7, 12);
    const y = rng.int(7, 12);
    const move = rng.pick([25, 50]);
    const call = rng.bool() ? rng.pick([0.35, 0.5]) : 0;
    const price = (r: number) => bondPrice(c * 10, FACE, r, n);
    const p0 = near(price(y));
    // A right to call takes a part of the gain away.
    const low = near(p0 + (price(y - move / 100) - p0) * (1 - call));
    const high = near(price(y + move / 100));
    const d = effectiveDuration(p0, low, high, move / 100);
    return {
      text: `A dealer works out what a bond of ${pickIssuer(rng)}${call > 0 ? ', which the issuer may call,' : ''} would cost at different yields. How many per cent does the price move for one percentage point of yield? Use all three prices.`,
      tables: [{ head: ['Yield to maturity', 'Price (₹)'], rows: [[p2(y - move / 100), plain(low)], [p2(y), plain(p0)], [p2(y + move / 100), plain(high)]] }],
      conventions: ['The bond yields the middle rate now. This measure is called effective duration.', 'Take the average over the move up and the move down.'],
      hints: ['By how much do the two outer prices differ, and how far apart are their yields?'],
      working: [
        { title: 'Between the outer prices', text: `${plain(low)} − ${plain(high)} = ${low - high}, over ${dec((2 * move) / 100, 2)} percentage points` },
        { title: 'In per cent of the price', text: `${low - high} ÷ ${plain(p0)} = ${dec(((low - high) / p0) * 100, 3)}%` },
        { title: 'For one point', text: `${dec(((low - high) / p0) * 100, 3)} ÷ ${dec((2 * move) / 100, 2)} = ${dec(d, 1)}` },
      ],
      explanation: call > 0
        ? 'The price rises less than it falls, as the issuer would call the bond if rates went down. A duration worked out from fixed payments cannot show this. So prices are used.'
        : 'This measure needs no formula for the payments. For a plain bond it comes to the modified duration.',
      answer: d,
      errors: keyed(rng, [
        err(2 * d, 'Forgot that the two outer yields lie two steps apart.', `From ${p2(y - move / 100)} to ${p2(y + move / 100)} it is ${dec((2 * move) / 100, 2)} points.`),
        err(((low - high) / p0) * 100, 'Did not divide by the move of the yield.', 'The result has to be stated for one percentage point.'),
        err(((low - p0) / p0 / (2 * move)) * 10_000, 'Took the rise alone, over both steps.', 'From the middle to the lower yield it is only one step.'),
err(((low - high) / (2 * move)) * 100, 'Gave the change in rupees.', `The question asks for per cent, so divide by the price of ${rupees(p0)}.`),
        err((d * move) / 100 / 2, 'Multiplied by the move instead of dividing.', 'Dividing states the change for one full point.'),
      ], 2),
    };
  },
  check(q) {
    const [r, p] = [0, 1].map((k) => columnOf(q, k)) as [number[], number[]];
    return ((at(p, 0) - at(p, 2)) / (at(r, 2) - at(r, 0)) / at(p, 1)) * 100;
  },
});

// ---------------------------------------------------------------- c3

const withBend = figureTemplate({
  id: 'V22.price-change-with-convexity',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const m = rng.int(45, 95) / 10;
    const c = roundTo(m * m * (rng.int(120, 160) / 100), 0);
    const move = rng.pick([1, 1.5, 2]) * rng.pick([-1, 1]);
    const [line, bend] = [changeOf(m, move), (c * move * move) / 200];
    const up = move > 0;
    const size = Math.abs(line + bend);
    return {
      text: `${pickBuyer(rng)} holds a long bond with a modified duration of ${dec(m, 1)} and a convexity of ${dec(c, 0)}. The market yield ${up ? 'rises' : 'falls'} at once by ${Math.abs(move) === 1 ? '1 percentage point' : `${dec(Math.abs(move), 1)} percentage points`}. By how many per cent does the price ${up ? 'fall' : 'rise'}, if duration and convexity are both taken into account?`,
      conventions: ['Both figures are for a yield of a year. Change of the price = −modified duration × move + ½ × convexity × move², with the move as a decimal.'],
      hints: ['Write the move as a decimal, such as 0.01.', `The part from convexity is above nil in both directions.`],
      working: [
        { title: 'By duration', text: `−${dec(m, 1)} × ${up ? '' : '−'}${dec(Math.abs(move) / 100, 3)} = ${line < 0 ? '−' : '+'}${dec(Math.abs(line), 2)}%` },
        { title: 'By convexity', text: `½ × ${dec(c, 0)} × ${dec(Math.abs(move) / 100, 3)}² = +${dec(bend, 3)}%` },
        { title: 'Together', text: `${line < 0 ? '−' : ''}${dec(Math.abs(line), 2)}% + ${dec(bend, 3)}% = ${line + bend < 0 ? '−' : '+'}${dec(size, 2)}%` },
      ],
      explanation: `Duration alone draws a straight line. The true curve lies above it on both sides, so the ${up ? 'loss is smaller' : 'gain is larger'} than the line says.`,
      answer: size,
      errors: keyed(rng, [
        err(Math.abs(line), 'Left convexity out.', `For a move of ${dec(Math.abs(move), 1)} points the bend of the curve counts.`),
        err(Math.abs(line - bend), 'Took the part from convexity off instead of adding it.', `It works in favour of the holder: ${up ? 'the fall gets smaller' : 'the rise gets larger'}.`),
        err(Math.abs(line + 2 * bend), 'Forgot the ½.', 'The part from convexity is half of convexity × move².'),
        err(Math.abs(line + bend / 2), 'Halved the part from convexity twice.', 'The ½ comes in once.'),
        err(bend, 'Gave the part from convexity alone.', 'Most of the change comes from duration.'),
      ], 2),
    };
  },
  check(q) {
    const [m, c, move] = [grab(q, /duration of ([\d.]+) and/), grab(q, /convexity of (\d+)/), grab(q, /by ([\d.]+) percentage/) / 100];
    const up = q.prompt.text.includes('yield rises');
    return Math.abs(100 * move * ((up ? -1 : 1) * m + 0.5 * c * move));
  },
});

const fromTable = figureTemplate({
  id: 'V22.convexity-from-present-values',
  conceptId: 'c3',
  difficulty: 'complex',
  format: NUMBERS,
  build(rng) {
    const n = rng.int(3, 4);
    const y = rng.int(6, 13);
    const c = rng.pick([6, 8, 10, 12]);
    const { values, price, table } = valuedFlows(c * 10, FACE, y, n);
    const top = sumOf(values.map((v, i) => v * (i + 1) * (i + 2)));
    const g = (1 + y / 100) ** 2;
    const answer = top / price / g;
    const squares = sumOf(values.map((v, i) => v * (i + 1) ** 2));
    return {
      text: `The table shows the payments of a bond and what each of them is worth today. What is the convexity of the bond?`,
      tables: [table],
      conventions: ['Convexity = sum of t × (t + 1) × present value, divided by the price and by (1 + yield)². The time t is in years.', 'The bond sells at the sum of the present values.'],
      hints: ['The years 1, 2, 3 take the weights 1 × 2, 2 × 3, 3 × 4.'],
      working: [
        { title: 'Weighted sum', text: `${values.map((v, i) => `${(i + 1) * (i + 2)} × ${plain(v)}`).join(' + ')} = ${plain(top)}` },
        { title: 'Price', text: rupees(price) },
        { title: 'Convexity', text: `${plain(top)} ÷ ${plain(price)} ÷ ${dec(1 + y / 100, 2)}² = ${dec(answer, 1)}` },
      ],
      explanation: `Late payments count far more than early ones, since their weight grows almost with the square of the time. That is why long bonds bend most.`,
      answer,
      errors: keyed(rng, [
        err(top / price, 'Did not divide by (1 + yield)².', 'Without this step the figure does not fit the formula for the price change.'),
        err(squares / price / g, 'Took t² as the weight.', 'The weight is t × (t + 1).'),
        err(top / price / (1 + y / 100), 'Divided by 1 + yield only once.', 'It belongs there squared, as convexity is a second step after duration.'),
        err(sumOf(values.map((v, i) => v * (i + 1))) / price, 'Gave the duration.', 'Convexity takes t × (t + 1) as the weight, and not t.'),
        err(top / FACE / g, 'Divided by the face value.', `The bond sells at ${rupees(price)}.`),
      ], 2),
    };
  },
  check(q) {
    const v = columnOf(q, 2);
    const y = Number(/at (\d+)%/.exec(q.prompt.tables?.[0]?.head[2] ?? '')?.[1]);
    return v.reduce((s, x, i) => s + x * ((i + 1) ** 2 + i + 1), 0) / sumOf(v) / (1 + y / 100) ** 2;
  },
});

export const priceTemplates: Template[] = [newPrice, holdingLoss, moveBehind, fromPrices, withBend, fromTable].map((t) => twoMarks(t as Template));
