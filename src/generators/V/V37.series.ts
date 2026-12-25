/** V37 figure templates on past prices: runs, serial correlation, a small edge against its costs, and a filter rule. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import { countRuns, expectedRuns, filterTrip, runsDeviation, serialCorrelation } from '@/engine/investment/efficiency';
import { toDecimals } from '@/engine/math/round';
import {
  add, apart, at, bare, computedTextTemplate, err, grab, gap, percents, pickListed, points, rate, readSigned, rupees, signedNumber, tidy, twoMarks,
} from './V37.shared';

const NO_CHANGE = 'Days on which the price did not change are left out.';

// ---------------------------------------------------------------- runs

const runsText = (n: number) => `${n} runs`;
const counted = computedTextTemplate({
  id: 'V37.count-the-runs',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const signs: number[] = [];
    let s = rng.pick([1, -1]);
    while (signs.length < 16) {
      for (let k = rng.pick([1, 1, 2, 2, 3, 4]); k > 0 && signs.length < 16; k--) signs.push(s);
      s = -s;
    }
    const n = countRuns(signs);
    const ups = signs.filter((x) => x > 0).length;
    const long = signs.filter((x, i) => x === signs[i - 1] && (i < 2 || signs[i - 2] !== x)).length;
    const slips = [n, n - 1, ups, 16 - ups, long, n + 1];
    if (new Set(slips).size < 5 || ups === n || 16 - ups === n || long === n || long < 2) return null;
    return {
      text: `The share of ${pickListed(rng)} closed higher (+) or lower (−) than the day before on 16 trading days:\n\n${signs.map((x) => (x > 0 ? '+' : '−')).join(' ')}\n\nHow many runs are there?`,
      conventions: ['A run is an unbroken series of equal signs. A single sign between two others is a run too.'],
      hints: ['Draw a stroke wherever the sign changes.'],
      working: [{ title: 'Count', text: `The sign changes ${n - 1} times, so there are ${n - 1} + 1 = ${n} runs.` }],
      explanation: `${n} runs. Whether this is few or many shows only in comparison with the number that chance would give.`,
      correct: runsText(n),
      errors: [
        err(runsText(n - 1), 'Counted the changes of sign.', 'The first run begins before the first change.', true),
        err(runsText(ups), 'Counted the days with a rise.', 'Rises that follow one another form one run.'),
        err(runsText(16 - ups), 'Counted the days with a fall.', 'Falls that follow one another form one run.'),
        err(runsText(long), 'Left out the runs of one day.', 'A single day between two changes is a run too.'),
      ],
    };
  },
  check: (q) => runsText(((/\n\n([+− ]+)\n\n/.exec(q.prompt.text)?.[1] ?? '').replace(/ /g, '').match(/\++|−+/g) ?? []).length),
});

const TREND = 'moves tend to go on';
const TURN = 'moves tend to turn round';
const CHANCE = 'no more than chance gives';
const reading = (z: number) => (z < -1.96 ? TREND : z > 1.96 ? TURN : CHANCE);
const verdict = (z: number, words = reading(z)) => `z = ${signedNumber(z)}: ${words}`;
const runsTest = computedTextTemplate({
  id: 'V37.verdict-of-the-runs-test',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [up, down] = [rng.int(40, 75), rng.int(40, 75)];
    const [e, s] = [expectedRuns(up, down), Number(toDecimals(runsDeviation(up, down), 1))];
    const aim = rng.pick([TREND, TURN, CHANCE]);
    const seen = Math.round(e + s * (aim === CHANCE ? rng.pick([-1, 1]) * (0.4 + 1.2 * rng.next()) : (aim === TREND ? -1 : 1) * (2.3 + 1.6 * rng.next())));
    const z = (seen - e) / s;
    const safe = (x: number) => Math.abs(Math.abs(x) - 1.96) > 0.12 && Math.abs(((Math.abs(x) * 100) % 1) - 0.5) > 0.03;
    const others = [(seen - (e - 1)) / s, (seen - (up + down) / 2) / s, (e - seen) / s];
    const wrong = aim === CHANCE ? (z < 0 ? TREND : TURN) : aim === TREND ? TURN : TREND;
    const slips = [verdict(z), verdict(z, wrong), ...others.map((x) => verdict(x))];
    if (reading(z) !== aim || Math.abs(up - down) < 6 || ![z, ...others].every(safe) || !apart(...slips)) return null;
    return {
      text: `Over ${up + down} trading days, the share of ${pickListed(rng)} rose on ${up} days and fell on ${down} days. There were ${seen} runs. If the order were pure chance, the number of runs would have a standard deviation of ${toDecimals(s, 1)}. What does the runs test say?`,
      conventions: ['Runs expected by chance = 2 × rises × falls ÷ (rises + falls) + 1.', 'z = (runs seen − runs expected) ÷ standard deviation. A z beyond −1.96 or +1.96 counts as more than chance.', NO_CHANGE],
      hints: ['How many runs would chance give?', 'Few runs mean long runs. What does that say about the moves?'],
      working: [
        { title: 'Expected runs', text: `2 × ${up} × ${down} ÷ ${up + down} + 1 = ${toDecimals(e, 2)}` },
        { title: 'z', text: `(${seen} − ${toDecimals(e, 2)}) ÷ ${toDecimals(s, 1)} = ${signedNumber(z)}` },
      ],
      explanation: aim === CHANCE
        ? `A z of ${signedNumber(z)} lies within ±1.96. The test finds nothing against the weak form. It does not prove it either.`
        : aim === TREND
          ? 'There are too few runs, so rises follow rises and falls follow falls more often than by chance. Whether money can be made of it depends on the size of the moves and on costs.'
          : 'There are too many runs, so the direction changes more often than by chance. Whether money can be made of it depends on the size of the moves and on costs.',
      correct: verdict(z),
      errors: [
        err(at(slips, 1), aim === CHANCE ? 'Read a meaning into a small z.' : 'Turned the reading round.', aim === CHANCE ? 'Within ±1.96, chance alone is a fair explanation.' : aim === TREND ? 'Too few runs are long runs: one direction lasts.' : 'Too many runs are short runs: the direction keeps changing.', true),
        err(at(slips, 2), 'Forgot the + 1 in the expected number.', 'The first run is there before the first change of sign.'),
        err(at(slips, 3), 'Took half of the days for the expected number.', 'The numbers of rises and falls count, and 1 is added.'),
        err(at(slips, 4), 'Took the runs seen off the runs expected.', 'z starts from what was seen.'),
      ],
    };
  },
  check(q) {
    const [n, up, down, seen, s] = [/Over (\d+)/, /rose on (\d+)/, /fell on (\d+)/, /were (\d+) runs/, /deviation of ([\d.]+\d)/].map((r) => grab(q, r)) as [number, number, number, number, number];
    return verdict((seen - 1 - (2 * up * down) / n) / s);
  },
});

// ---------------------------------------------------------------- serial correlation

const plain = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x)}`;
const serial = computedTextTemplate({
  id: 'V37.serial-correlation-of-six-days',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const d = Array.from({ length: 5 }, () => rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]));
    const last = -add(d);
    const xs = [...d, last];
    if (last === 0 || Math.abs(last) > 6) return null;
    const square = add(xs.map((x) => x * x));
    const lag = (k: number) => add(xs.slice(k).map((x, i) => x * at(xs, i)));
    const r = lag(1) / square;
    const products = xs.slice(1).map((x, i) => x * at(xs, i));
    const loose = add(products.map(Math.abs)) / square;
    const all = [r, loose, (lag(1) + last * at(xs, 0)) / square, lag(2) / square, -r];
    const slips = all.map((x) => signedNumber(x));
    if (Math.abs(r) < 0.1 || Math.abs(r) > 0.85 || loose > 0.99 || all.some((x) => Math.abs(((Math.abs(x) * 100) % 1) - 0.5) < 0.02 || Math.abs(x) < 0.005) || !apart(...slips)) return null;
    return {
      text: `On six days in a row, the return of ${pickListed(rng)} was, in percent: ${xs.map((x) => (x < 0 ? `−${-x}` : `+${x}`)).join(', ')}. What is the serial correlation of these returns from one day to the next?`,
      conventions: ['Serial correlation = sum of (return × return of the day before) ÷ sum of all squared returns. Returns are taken from their average, which is nil here.'],
      hints: ['Six days make five pairs of neighbours.'],
      working: [
        { title: 'Products of neighbours', text: `${products.map((x) => bare(x)).join(' + ')} = ${plain(lag(1))}` },
        { title: 'Squares', text: `${xs.map((x) => x * x).join(' + ')} = ${square}` },
        { title: 'Serial correlation', text: `${plain(lag(1))} ÷ ${square} = ${signedNumber(r)}` },
      ],
      explanation: `${signedNumber(r)}. ${r > 0 ? 'A rise tended to follow a rise.' : 'A fall tended to follow a rise, and the other way round.'} Six days are far too few for a verdict. With many days, figures within ±2 ÷ √(number of days) count as chance.`,
      correct: signedNumber(r),
      errors: [
        err(at(slips, 1), 'Left the signs out of the products.', 'The signs show whether two neighbours lie on the same side.', true),
        err(at(slips, 2), 'Added the product of the last and the first day.', 'They are not neighbours. Six days make five pairs.'),
        err(at(slips, 3), 'Multiplied returns that lie two days apart.', 'The question asks for one day to the next.'),
        err(at(slips, 4), 'Lost the sign of the sum.', `The products add up to ${plain(lag(1))}.`),
      ],
    };
  },
  check(q) {
    const xs = (/in percent: ([^.]+)\./.exec(q.prompt.text)?.[1] ?? '').split(', ').map(readSigned);
    return signedNumber(serialCorrelation(xs));
  },
});

const pays = (f: number, cost: number) => `${rate(f)}: ${f > cost ? 'buying pays after costs' : 'costs eat up the gain'}`;
const edge = computedTextTemplate({
  id: 'V37.small-edge-against-its-costs',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [r, rise, cost] = [rng.int(5, 30) / 100, rng.int(3, 12) / 2, rng.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6])];
    const s = rng.pick([1.2, 1.4, 1.6, 1.8, 2.2, 2.4]);
    const f = tidy(r * rise);
    const turned = `${rate(f)}: ${f > cost ? 'costs eat up the gain' : 'buying pays after costs'}`;
    const others = [tidy(r * s), tidy(r * r * rise), tidy(f + rise), tidy(rise * (1 - r))];
    const slips = [pays(f, cost), turned, ...others.map((x) => pays(x, cost))];
    if (Math.abs(f - cost) < 0.06 || (f > cost) !== rng.bool() || others.some((x) => Math.abs(x - cost) < 0.02) || !apart(...slips)) return null;
    return {
      text: `Over many years, the daily returns of ${pickListed(rng)} had an average of nil, a standard deviation of ${s}% and a serial correlation of +${toDecimals(r, 2)} from one day to the next. Today the share rose by ${rate(rise)}. Which return does this suggest for tomorrow? And would it pay to buy at today’s close and to sell at tomorrow’s, if both deals together cost ${rate(cost)}?`,
      conventions: ['Forecast by the straight line through the past: return of tomorrow = serial correlation × return of today. The average is nil, and both days have the same standard deviation.'],
      hints: ['How much of today’s rise carries over to tomorrow, on average?', 'Then set the figure against the costs.'],
      working: [
        { title: 'Forecast', text: `${toDecimals(r, 2)} × ${rate(rise)} = ${rate(f)}` },
        { title: 'After costs', text: `${rate(f)} − ${rate(cost)} = ${gap(f - cost)}` },
      ],
      explanation: f > cost
        ? `On average ${points(f - cost)} would be left. A finding of this kind speaks against the weak form, if it holds on fresh prices as well and is not a reward for risk.`
        : `A pattern may exist and still be of no use. The market counts as weak-form efficient as long as costs are larger than the gain.`,
      correct: pays(f, cost),
      errors: [
        err(at(slips, 1), 'Drew the wrong verdict from the right figure.', `The two deals cost ${rate(cost)}.`, true),
        err(at(slips, 2), 'Multiplied the correlation by the standard deviation.', 'The rise of today is what may go on. The standard deviations of both days cancel out.'),
        err(at(slips, 3), 'Squared the correlation.', 'The square is the part of the variance that is explained, not the forecast.'),
        err(at(slips, 4), 'Added the rise of today, which has passed.', 'Whoever buys at the close gets the return of tomorrow only.'),
        err(at(slips, 5), 'Took off the part that carries over.', 'The correlation itself gives the part that carries over.'),
      ],
    };
  },
  check: (q) => {
    const [, rise, cost] = percents(q) as [number, number, number];
    return pays(tidy((grab(q, /correlation of \+(0\.\d+)/) * 100 * rise) / 100), cost);
  },
});

// ---------------------------------------------------------------- filter rule

const result = (x: number) => `${x < 0 ? 'Loss' : 'Gain'} of ${rupees(Math.abs(x))}`;
const filter = computedTextTemplate({
  id: 'V37.filter-rule-after-costs',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const size = rng.pick([4, 5, 6]);
    const start = rng.step(200, 500, 10);
    const xs = [start];
    const drift = [rng.int(-3, -1), rng.int(-4, -1), rng.int(2, 6), rng.int(2, 6), rng.int(2, 6), rng.int(2, 7), rng.int(-4, -1), rng.int(-4, -2), rng.int(-5, -2)];
    for (const p of drift) xs.push(Math.round(at(xs, xs.length - 1) * (1 + p / 100)));
    const trip = filterTrip(xs, size);
    if (trip === null || trip.sellDay < 8) return null;
    const { buy, sell, buyDay, sellDay } = trip;
    const lot = 1000;
    const cost = rng.pick([0.2, 0.4, 0.5]);
    const fees = (a: number, b: number) => ((a + b) * lot * cost) / 100;
    const [low, high] = [Math.min(...xs.slice(0, buyDay)), Math.max(...xs.slice(buyDay - 1, sellDay))];
    const net = tidy((sell - buy) * lot - fees(buy, sell));
    const all = [net, (sell - buy) * lot, (high - low) * lot - fees(low, high), (at(xs, xs.length - 1) - start) * lot - fees(start, at(xs, xs.length - 1)), (sell - buy) * lot - (buy * lot * cost) / 100].map(tidy);
    if (all.some((x) => !Number.isInteger(x) || x === 0) || !apart(...all.map(result)) || net > 0 !== rng.bool(0.4)) return null;
    // No close may lie on the edge of the filter.
    const edges = xs.map((p, i) => (i + 1 <= buyDay ? p / (Math.min(...xs.slice(0, Math.max(1, i))) * (1 + size / 100)) : p / (Math.max(...xs.slice(buyDay - 1, i)) * (1 - size / 100))));
    if (edges.slice(1).some((x) => Math.abs(x - 1) < 0.002)) return null;
    return {
      text: `A trader tests a filter rule of ${size}% on the share of ${pickListed(rng)}: buy at the first close that lies at least ${size}% above the lowest close so far; sell at the first close after that which lies at least ${size}% below the highest close since the purchase. What would the rule have brought on ${lot.toLocaleString('en-IN')} shares, after costs of ${cost}% on each of the two deals?`,
      tables: [table(['Day', 'Close (₹)'], xs.map((x, i) => [String(i + 1), String(x)]))],
      conventions: ['Deals take place at the close that gives the signal. The costs are charged on the value of each deal. The rule makes one purchase and one sale.'],
      hints: ['Find the lowest close first, and the price that lies the filter above it.', 'Then follow the highest close since the purchase.'],
      working: [
        { title: 'Purchase', text: `Lowest close ₹ ${low}, + ${size}% = ₹ ${bare(low * (1 + size / 100), 2)}. First reached on day ${buyDay}, at ₹ ${buy}.` },
        { title: 'Sale', text: `Highest close since then ₹ ${high}, − ${size}% = ₹ ${bare(high * (1 - size / 100), 2)}. Reached on day ${sellDay}, at ₹ ${sell}.` },
        { title: 'Before costs', text: `(${sell} − ${buy}) × ${lot.toLocaleString('en-IN')} = ${result((sell - buy) * lot).toLowerCase()}` },
        { title: 'Costs', text: `(${buy} + ${sell}) × ${lot.toLocaleString('en-IN')} × ${cost}% = ${rupees(fees(buy, sell))}` },
      ],
      explanation: `${result(net)}. A filter always buys above the low and sells below the high, so it gives away about two filters of each wave, and the costs come on top. Smaller filters trade more often and pay more.`,
      correct: result(net),
      errors: [
        err(result(at(all, 1)), 'Left out the costs.', `Each deal costs ${cost}% of its value.`),
        err(result(at(all, 2)), 'Bought at the lowest and sold at the highest close.', 'The rule needs the filter as its signal, so it is late both times.', true),
        err(result(at(all, 3)), 'Held the share from the first to the last day.', 'That is the yardstick for the rule, not the rule.'),
        err(result(at(all, 4)), 'Charged the costs of one deal only.', 'The sale costs money too.'),
      ],
    };
  },
  check(q) {
    const xs = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
    const [size, cost] = percents(q) as [number, number];
    const costs = Number(/costs of ([\d.]+)%/.exec(q.prompt.text)?.[1] ?? cost);
    const t = filterTrip(xs, size);
    return t === null ? 'no trade' : result(Math.round(1000 * (t.sell * (1 - costs / 100) - t.buy * (1 + costs / 100))));
  },
});

export const seriesTemplates: Template[] = [counted, serial, runsTest, edge, filter].map((t) => twoMarks(t as Template));
