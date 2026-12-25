/** V18 templates on moving averages (c5): simple and exponential averages, the price that leaves an average where it is, the day of a crossing, and a rule after its costs (c8). */
import { exponentialAverages, nextExponential, simpleAverages, smoothing, tradesNet } from '@/engine/investment/technical';
import type { Template } from '../api';
import { PAISE, RUPEES, at, column, computedTextTemplate, daysTable, dec, err, figureTemplate, grab, keyed, paise, percents, pickListed, rupees, sum, tidy, twoMarks, walk } from './V18.shared';

const mean = (xs: readonly number[]): number => sum(xs) / xs.length;

const simple = figureTemplate({
  id: 'V18.simple-average-today',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const p = walk(rng, rng.step(180, 620, 5), 7, 14, rng.pick([-6, -4, 5, 7]));
    const now = p.slice(2);
    return {
      text: `The table shows the closing prices of ${c.firm} on the last seven trading days. What is the simple 5-day moving average on day 7?`,
      tables: [daysTable([['Closing price (₹)', p]])],
      hints: ['Which five days does the average of day 7 cover?'],
      working: [
        { title: 'Days', text: 'Days 3 to 7, the latest five' },
        { title: 'Average', text: `(${now.join(' + ')}) ÷ 5 = ${sum(now)} ÷ 5 = ${paise(mean(now))}` },
      ],
      explanation: 'Each new day brings its price in and drops the oldest one out. That is why the average moves. It smooths single days, but it always lags behind the price.',
      answer: mean(now),
      errors: keyed(rng, [
        err(mean(p), 'Took all seven days.', 'A 5-day average uses the latest five prices only.'),
        err(mean(p.slice(1, 6)), 'Left out the price of day 7.', 'The average of day 7 includes the close of that day.'),
        err(mean(p.slice(0, 5)), 'Took the first five days.', 'This was the average on day 5.'),
        err((at(p, 6) + at(p, 2)) / 2, 'Took the middle of the first and the last price.', 'All five prices count, each with the same weight.'),
      ], 3),
    };
  },
  check: (q) => mean(column(q, 1).slice(-5)),
});

const NS = [[3, 0.5], [4, 0.4], [7, 0.25], [9, 0.2], [15, 0.125], [19, 0.1], [39, 0.05]] as const;
const exponential = figureTemplate({
  id: 'V18.exponential-average-next',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const [n, a] = rng.pick(NS);
    const before = rng.step(200, 700, 4);
    const price = before + rng.pick([-1, 1]) * rng.step(12, 60, 4);
    const answer = nextExponential(before, price, n);
    return {
      text: `Yesterday, the exponential moving average of ${c.firm} over ${n} days stood at ${rupees(before)}. Today the share closes at ${rupees(price)}. What is the exponential average today?`,
      conventions: ['Weight of today’s price = 2 ÷ (number of days + 1).'],
      hints: ['The average moves a part of the way from its old value towards the new price. Which part?'],
      working: [
        { title: 'Weight', text: `2 ÷ (${n} + 1) = ${a}` },
        { title: 'Average', text: `${rupees(before)} ${price > before ? '+' : '−'} ${a} × ${rupees(Math.abs(price - before))} = ${paise(answer)}` },
      ],
      explanation: `Today’s price counts ${dec(a * 100, a * 1000 % 10 === 0 ? 0 : 1)}%, and all earlier days together the rest. Older prices fade out step by step. In a simple average they count in full until they suddenly drop out.`,
      answer,
      errors: keyed(rng, [
        err(before + (price - before) / n, `Gave today’s price a weight of 1 ÷ ${n}.`, 'That would be its weight in a simple average. Here it is 2 ÷ (days + 1).'),
        err(before - a * (price - before), 'Moved the average the wrong way.', 'The average follows the price.'),
        err((before + price) / 2, 'Took the middle of the two figures.', n === 3 ? 'Work with the weight.' : 'The weights are not equal.'),
        err(price - a * (price - before), 'Exchanged the two weights.', 'The larger part belongs to yesterday’s average.'),
        err(before + (2 / n) * (price - before), `Used 2 ÷ ${n} as the weight.`, 'One is added to the number of days first.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.05), 2),
    };
  },
  check(q) {
    const [b = NaN, p = NaN] = [grab(q, /stood at ₹ ([\d,]+)/), grab(q, /closes at ₹ ([\d,]+)/)];
    const a = smoothing(grab(q, /over (\d+) days/));
    return a * p + (1 - a) * b;
  },
});

const threeDays = figureTemplate({
  id: 'V18.exponential-average-over-days',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const p = walk(rng, rng.step(200, 600, 10), 6, 18, rng.pick([-7, 6, 9]));
    const [first, later] = [p.slice(0, 3), p.slice(3)];
    const start = mean(first);
    if (!Number.isInteger(start)) return null;
    const run = exponentialAverages(start, later, 3);
    const answer = at(run, 2);
    return {
      text: `The table shows six closing prices of ${c.firm}. A reader of charts wants the exponential moving average over 3 days. The first value, for day 3, is the simple average of days 1 to 3. What is the exponential average on day 6?`,
      tables: [daysTable([['Closing price (₹)', p]])],
      conventions: ['Weight of the newest price = 2 ÷ (3 + 1) = 0.5. Carry on with unrounded figures.'],
      hints: ['Start with day 3. Then go on day by day, each time from the average of the day before.'],
      working: [
        { title: 'Day 3', text: `(${first.join(' + ')}) ÷ 3 = ${start}` },
        ...later.map((x, i) => ({ title: `Day ${i + 4}`, text: `0.5 × ${x} + 0.5 × ${tidy(i === 0 ? start : at(run, i - 1))} = ${tidy(at(run, i))}` })),
      ],
      explanation: `On day 6 the price of that day counts one half, day 5 a quarter, day 4 an eighth, and days 1 to 3 together the last eighth. The simple average of days 4 to 6 would be ${paise(mean(later))}.`,
      answer,
      errors: keyed(rng, [
        err(mean(later), 'Gave the simple average of the last three days.', 'In an exponential average, the newest price counts most.'),
        err(at(run, 1), 'Stopped at day 5.', 'One more step is needed.'),
        err((at(p, 5) + start) / 2, 'Went from day 3 straight to day 6.', 'Days 4 and 5 have their own weights.'),
        err((at(p, 5) + at(p, 4)) / 2, 'Averaged the last two prices.', 'The other half belongs to the average of day 5, and not to its price.'),
      ], 2),
    };
  },
  check(q) {
    const p = column(q, 1);
    return 0.5 * at(p, 5) + 0.25 * at(p, 4) + 0.125 * at(p, 3) + 0.125 * ((at(p, 0) + at(p, 1) + at(p, 2)) / 3);
  },
});

const unmoved = figureTemplate({
  id: 'V18.close-that-keeps-the-average',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = pickListed(rng);
    const p = walk(rng, rng.step(180, 640, 5), 6, 16, rng.pick([-5, 4, 6]));
    const last = p.slice(1);
    const lift = rng.pick([1, 2, 3]);
    const answer = at(last, 0) + 5 * lift;
    if (!Number.isInteger(mean(last)) || new Set(p).size < 6) return null;
    return {
      text: `The table shows the last six closing prices of ${c.firm}. The simple 5-day moving average stands at ${rupees(mean(last))} on day 6. At which close on day 7 will the average be exactly ${rupees(lift)} higher than on day 6?`,
      tables: [daysTable([['Closing price (₹)', p]])],
      hints: ['On day 7, one price comes in and one drops out. Which one drops out?'],
      working: [
        { title: 'Price that drops out', text: `Day 2, with ${rupees(at(last, 0))}` },
        { title: 'Rise of the sum', text: `5 × ${rupees(lift)} = ${rupees(5 * lift)}` },
        { title: 'Close needed', text: `${rupees(at(last, 0))} + ${rupees(5 * lift)} = ${rupees(answer)}` },
      ],
      explanation: `A simple average rises on any day on which the new price is above the one that drops out, here ${rupees(at(last, 0))}. So its move says as much about the price of five days ago as about that of today.`,
      answer,
      errors: keyed(rng, [
        err(mean(last) + lift, 'Named the new average as the close.', 'A price that high is only one of five.'),
        err(at(p, 0) + 5 * lift, 'Let day 1 drop out.', 'Day 1 left the average on day 6 already.'),
        err(at(p, 5) + 5 * lift, 'Compared with the last close.', 'What counts is the price that drops out.'),
        err(at(last, 0) + lift, 'Forgot that five prices share the rise.', 'The sum of the five has to rise by 5 times as much.'),
        err(mean(last) + 5 * lift, 'Added the rise of the sum to the average.', 'It has to be added to the price that drops out.'),
      ], 3),
    };
  },
  check(q) {
    const p = column(q, 1);
    const want = grab(q, /stands at ₹ ([\d,]+)/) + grab(q, /exactly ₹ (\d+) higher/);
    return want * 5 - sum(p.slice(2));
  },
});

/** Days (from 1) on which the short average goes from below the long one to above it. */
function crossings(p: readonly number[]): number[] {
  const [s, l] = [simpleAverages(p, 2), simpleAverages(p, 4)];
  const gap = l.map((x, i) => at(s, i + 2) - x);
  return gap.flatMap((g, i) => (i > 0 && g > 0 && at(gap, i - 1) < 0 ? [i + 4] : []));
}
const crossing = computedTextTemplate({
  id: 'V18.day-of-the-crossing',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const c = pickListed(rng);
    const p = [rng.step(240, 560, 4)];
    const turn = rng.int(4, 6);
    for (let i = 1; i < 9; i++) p.push(at(p, i - 1) + (i < turn ? -1 : 1) * rng.step(2, 12, 2));
    const days = crossings(p);
    const [s, l] = [simpleAverages(p, 2), simpleAverages(p, 4)];
    const gaps = l.map((x, i) => at(s, i + 2) - x);
    if (days.length !== 1 || gaps.some((g) => g === 0)) return null;
    const day = at(days, 0);
    const low = p.indexOf(Math.min(...p)) + 1;
    const above = p.findIndex((x, i) => i >= 3 && i + 1 > low && x > at(l, i - 3)) + 1;
    const line = (d: number) => `Day ${d}`;
    const slips = new Map<number, [string, string]>();
    const add = (d: number, m: string, w: string) => { if (d >= 4 && d <= 9 && d !== day && !slips.has(d)) slips.set(d, [m, w]); };
    add(low, 'Named the day of the lowest price.', 'Averages lag behind the price, so they cross later.');
    add(above, 'Named the day on which the price itself crossed the long average.', 'The question compares the two averages.');
    add(low + 1, 'Named the first day with a higher price.', 'One higher price does not lift the short average above the long one at once.');
    add(day + 1, 'Named the first day after the crossing.', 'The short average was above the long one a day earlier.');
    add(day - 1, 'Named the last day on which the short average was still below.', 'The crossing comes a day later.');
    add(day + 2, 'Waited two days too long.', 'The short average had been above for two days by then.');
    const wrong = [...slips].slice(0, 3);
    if (wrong.length < 3) return null;
    const k = rng.int(0, 1);
    return {
      text: `The table shows nine closing prices of ${c.firm}. A chart reader compares the 2-day simple average with the 4-day simple average. On which day does the short average stand above the long one for the first time?`,
      tables: [daysTable([['Closing price (₹)', p]])],
      hints: ['The long average starts on day 4. Work out both from there on.'],
      working: l.map((x, i) => ({ title: line(i + 4), text: `${dec(at(s, i + 2), 1)} against ${dec(x, 1)}` })).slice(Math.max(0, day - 6), day - 2),
      explanation: `The lowest price came on day ${low}, but the averages cross on day ${day}. By then the share has risen by ${rupees(at(p, day - 1) - at(p, low - 1))}. A crossing never shows the turn itself, only that it has already happened.`,
      correct: line(day),
      errors: wrong.map(([d, [m, w]], i) => err(line(d), m, w, i === k ? true : undefined)),
    };
  },
  check: (q) => `Day ${at(crossings(column(q, 1)), 0)}`,
});

const afterCosts = figureTemplate({
  id: 'V18.rule-after-its-costs',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const start = rng.step(200, 500, 10);
    const trips: [number, number][] = [];
    let p = start;
    for (let i = 0; i < 3; i++) {
      const sell = p + rng.step(-15, 35, 5);
      trips.push([p, sell]);
      p = sell + rng.step(-15, 20, 5);
    }
    const cost = rng.pick([0.5, 0.6, 0.8, 1]);
    const answer = tradesNet(trips, cost);
    const gross = sum(trips.map(([b, s]) => s - b));
    const buys = sum(trips.map(([b]) => b));
    const hold = p - start;
    const lastSale = at(at(trips, 2), 1);
    if (answer < 8 || trips.some(([b, s]) => b === s) || hold === gross) return null;
    return {
      text: `A trader followed the crossings of two averages in the share of ${c.firm} for a year. The rule led to three round trips. Each purchase and each sale cost ${cost}% of its price in charges and price gaps. What did the rule bring for one share, after these costs?`,
      tables: [{ head: ['Round trip', 'Bought at (₹)', 'Sold at (₹)'], rows: trips.map(([b, s], i) => [String(i + 1), String(b), String(s)]) }],
      conventions: ['Ignore interest and tax.'],
      hints: ['How many times does the cost have to be paid?'],
      working: [
        { title: 'Before costs', text: `${trips.map(([b, s]) => `${s < b ? '−' : ''}${Math.abs(s - b)}`).join(' + ').replace('+ −', '− ').replace('+ −', '− ')} = ${rupees(gross)}` },
        { title: 'Costs', text: `${cost}% of all prices paid and received, ${rupees(buys + sum(trips.map(([, s]) => s)))}: ${paise(gross - answer)}` },
        { title: 'After costs', text: `${rupees(gross)} − ${paise(gross - answer)} = ${paise(answer)}` },
      ],
      explanation: `Costs took ${dec(((gross - answer) / gross) * 100, 0)}% of the gain. Whoever simply held the share from the first purchase to the end of the year, when it stood at ${rupees(p)}, had a ${hold >= 0 ? 'gain' : 'loss'} of ${rupees(Math.abs(hold))} before the cost of one round trip. A rule has to be judged after costs and beside holding.`,
      answer,
      errors: keyed(rng, [
        err(gross, 'Left out the costs.', 'They are paid six times.'),
        err(gross - (buys * cost) / 100, 'Charged the purchases only.', 'Each sale costs as much again.'),
        err(gross - (at(at(trips, 0), 0) * cost * 2) / 100, 'Charged one round trip only.', 'The rule traded three times.'),
        err(gross - 2 * (gross - answer), 'Charged each purchase and each sale twice.', 'Each price is charged once.'),
        err(lastSale - start - (gross - answer), 'Counted the price moves between the round trips as well.', 'From a sale to the next purchase, the trader holds no share.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.05 && e.value > 0), 4),
    };
  },
  check(q) {
    const [b, s] = [column(q, 1), column(q, 2)];
    const k = at(percents(q), 0) / 100;
    return sum(s.map((x) => x * (1 - k))) - sum(b.map((x) => x * (1 + k)));
  },
});

export const averageTemplates: Template[] = [simple, exponential, threeDays, unmoved, crossing, afterCosts].map((t) => twoMarks(t as Template));
