/** V22 templates on duration itself (c1), what makes it long (c4), and portfolios with a horizon (c5). */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { bondFlows } from '@/engine/investment/bonds';
import { macaulay, portfolioDuration, shareOfLonger } from '@/engine/investment/duration';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  FACE, MACAULAY, RUPEES, USE_FACTORS, YEARLY, YEARS_2, amounts, at, columnOf, computedTextTemplate, dec, err, factorTable, factorText, figureTemplate, grab, keyed, near, paise, patiently, percents, pickIssuer,
  printedFactor, rupees, sumOf, twoMarks, valuedFlows, y2,
} from './V22.shared';

/** '4,974.52' */
const two = (x: number) => paise(x).replace('₹ ', '');

const plain = (x: number): string => rupees(x).replace('₹ ', '');

// ---------------------------------------------------------------- c1

const fromValues = figureTemplate({
  id: 'V22.duration-from-present-values',
  conceptId: 'c1',
  difficulty: 'easy',
  format: YEARS_2,
  build(rng) {
    const n = rng.int(3, 4);
    const y = rng.int(7, 13);
    const c = rng.pick([6, 8, 10, 12, 15]);
    if (c === y) return null;
    const { flows, values, price, table } = valuedFlows(c * 10, FACE, y, n);
    const weighted = values.map((v, i) => v * (i + 1));
    const answer = sumOf(weighted) / price;
    return {
      text: `The table shows the payments of a bond of ${pickIssuer(rng)} and what each of them is worth today. What is the duration of the bond?`,
      tables: [table],
      conventions: [MACAULAY, 'The bond sells at the sum of the present values.'],
      hints: ['How long must the holder wait on average, if each payment counts by its worth of today?'],
      working: [
        { title: 'Price', text: `${values.map(plain).join(' + ')} = ${rupees(price)}` },
        { title: 'Years × worth', text: `${values.map((v, i) => `${i + 1} × ${plain(v)}`).join(' + ')} = ${plain(sumOf(weighted))}` },
        { title: 'Duration', text: `${plain(sumOf(weighted))} ÷ ${plain(price)} = ${y2(answer)}` },
      ],
      explanation: `The bond ends after ${n} years, but the coupons come sooner. So the average wait is a little shorter than ${n} years.`,
      answer,
      errors: keyed(rng, [
        err(sumOf(flows.map((x, i) => x * (i + 1))) / sumOf(flows), 'Weighted the years by the payments themselves.', 'Each payment counts by its present value, as a later rupee is worth less.'),
        err(sumOf(weighted) / FACE, 'Divided by the face value.', `The weights must add up to 1, so divide by the price of ${rupees(price)}.`),
        err(answer / (1 + y / 100), 'Gave the modified duration.', 'It is the duration divided by 1 + yield, and serves for changes of the price.'),
        err(sumOf(weighted) / sumOf(flows), 'Divided by the sum of the payments.', 'The weights are present values, so divide by their sum.'),
        err((n + 1) / 2, 'Took the plain average of the years.', 'The last payment is by far the largest.'),
      ], 2),
    };
  },
  check(q) {
    const v = columnOf(q, 2);
    // Counted from the end: life less the average time that each payment comes earlier.
    return v.length - v.reduce((s, x, i) => s + x * (v.length - 1 - i), 0) / sumOf(v);
  },
});

const couponBond = figureTemplate({
  id: 'V22.duration-of-a-coupon-bond',
  conceptId: 'c1',
  difficulty: 'complex',
  format: YEARS_2,
  build(rng) {
    const n = rng.int(3, 5);
    const y = rng.int(7, 12);
    const c = rng.pick([6, 7, 8, 9, 10, 11, 12, 14]);
    const back = FACE + rng.pick([0, 0, 50, 100]);
    if (c === y) return null;
    const f = Array.from({ length: n }, (_, i) => pvFactor(y, i + 1, 3));
    const flows = bondFlows(c * 10, back, n);
    const v = flows.map((x, i) => x * at(f, i));
    const price = sumOf(v);
    const answer = sumOf(v.map((x, i) => x * (i + 1))) / price;
    const lost = [...v.slice(0, -1), back * at(f, n - 1)];
    return {
      text: `A bond of ${pickIssuer(rng)} pays ${c}% a year on its face value of ${rupees(FACE)} and is repaid at ${back === FACE ? 'face value' : rupees(back)} in ${n} years. Its yield to maturity is ${y}%. Find its duration.`,
      tables: [{ head: ['End of year', ...f.map((_, i) => String(i + 1))], rows: [[`Factor at ${y}%`, ...f.map((x) => factorText(x))]] }],
      conventions: [YEARLY, MACAULAY, USE_FACTORS],
      hints: ['Find the present value of each payment first. The last one holds coupon and repayment.', 'Multiply each present value by its year, add up, and divide by the price.'],
      working: [
        { title: 'Present values', text: `${v.map((x, i) => `${plain(at(flows, i))} × ${factorText(at(f, i))} = ${dec(x, 2)}`).join('; ')}. Price ${paise(price)}` },
        { title: 'Years × present value', text: `${v.map((x, i) => `${i + 1} × ${dec(x, 2)}`).join(' + ')} = ${two(sumOf(v.map((x, i) => x * (i + 1))))}` },
        { title: 'Duration', text: `${two(sumOf(v.map((x, i) => x * (i + 1))))} ÷ ${two(price)} = ${y2(answer)}` },
      ],
      explanation: `The last payment has most of the weight, so the duration lies close to ${n} years. A higher coupon would shorten it.`,
      answer,
      errors: keyed(rng, [
        err(sumOf(flows.map((x, i) => x * (i + 1))) / sumOf(flows), 'Weighted the years by payments that were not discounted.', 'The weights are present values.'),
        err(sumOf(v.map((x, i) => x * (i + 1))) / FACE, 'Divided by the face value.', `At a yield of ${y}% the bond is worth ${paise(price)}.`),
        err(answer / (1 + y / 100), 'Gave the modified duration.', 'Dividing by 1 + yield turns the duration into a measure of price changes.'),
        err(sumOf(lost.map((x, i) => x * (i + 1))) / sumOf(lost), 'Left out the last coupon.', `In year ${n} the holder gets coupon and repayment.`),
        err(answer * (1 + y / 100), 'Multiplied by 1 + yield.', 'The weighted average is the duration already.'),
      ], 3),
    };
  },
  check(q) {
    const f = (q.prompt.tables?.[0]?.rows[0] ?? []).slice(1).map(Number);
    const c = 10 * (percents(q)[0] as number);
    const back = /repaid at ₹ ([\d,]+\d)/.exec(q.prompt.text)?.[1]?.replace(/,/g, '') ?? FACE;
    const n = f.length;
    const top = c * f.reduce((s, x, i) => s + (i + 1) * x, 0) + n * Number(back) * at(f, n - 1);
    return top / (c * sumOf(f) + Number(back) * at(f, n - 1));
  },
});

const atPar = figureTemplate({
  id: 'V22.duration-of-a-bond-at-face-value',
  conceptId: 'c1',
  difficulty: 'medium',
  format: YEARS_2,
  build(rng) {
    const n = rng.int(5, 15);
    const y = rng.int(7, 13);
    const [a, b] = [annuityFactor(y, n, 3), annuityFactor(y, n - 1, 3)];
    const answer = 1 + b;
    return {
      text: `A new bond of ${pickIssuer(rng)} is sold at its face value and will be repaid at face value in ${n} years. It pays a coupon of ${y}% a year. What is its duration?`,
      tables: [factorTable([y], [n - 1, n], [n])],
      conventions: [YEARLY, MACAULAY, `${USE_FACTORS} Each coupon counts from the end of its year.`],
      hints: ['At face value the yield equals the coupon rate. Then there is a short way with the annuity factor.', `The duration is (1 + yield) × annuity factor for ${n} years. This is the same as 1 + annuity factor for ${n - 1} years.`],
      working: [
        { title: 'Yield', text: `Price = face value = repayment, so the yield is ${y}%` },
        { title: 'Duration', text: `(1 + yield) × annuity factor for ${n} years = 1 + annuity factor for ${n - 1} years = 1 + ${factorText(b)} = ${y2(answer)}` },
      ],
      explanation: `The short way holds only for a bond that sells and is repaid at face value, just after a coupon. The long way, year by year, gives the same but for rounding of the factors.`,
      answer,
      errors: keyed(rng, [
        err(a, `Gave the annuity factor for ${n} years.`, 'This is the modified duration. Multiply by 1 + yield for the duration.'),
        err((n + 1) / 2, 'Took the middle of all years.', 'The repayment at the end weighs far more than any coupon.'),
        err(n, 'Gave the life of the bond.', 'Only a bond without coupons has a duration as long as its life.'),
        err(a * (1 + y / 100) ** 2, 'Multiplied by 1 + yield twice.', 'Once is enough.'),
      ], 1),
    };
  },
  check(q) {
    const y = percents(q)[0] as number;
    const n = grab(q, /in (\d+) years/);
    const d = 1 + printedFactor(q, y, `each of ${n - 1}`);
    return Math.abs(macaulay(bondFlows(10 * y, FACE, n), y) - d) < 0.002 ? d : NaN;
  },
});

// ---------------------------------------------------------------- c4

const NAMES = ['P', 'Q', 'R', 'S'] as const;
const inOrder = computedTextTemplate({
  id: 'V22.order-of-four-durations',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const y = rng.int(7, 11);
    const [short, long] = [rng.int(3, 5), rng.int(8, 12)];
    const [low, high] = [rng.int(4, 6), rng.int(10, 14)];
    const set = [{ n: short, c: high }, { n: short, c: 0 }, { n: long, c: high }, { n: long, c: low }];
    const own = set.map((b) => macaulay(bondFlows(b.c * 10, FACE, b.n), y));
    if (own.some((d, i) => i > 0 && d - at(own, i - 1) < 0.25)) return null;
    const place = rng.shuffle([0, 1, 2, 3]);
    const name = (i: number) => at(NAMES, place.indexOf(i));
    const say = (xs: readonly number[]) => xs.map(name).join(', ');
    const byCoupon = [0, 2, 3, 1];
    return {
      text: `Four sound bonds all yield ${y}% a year and are repaid at ${rupees(FACE)}. Put them in order of duration, the shortest first.`,
      tables: [{ head: ['Bond', 'Years to run', 'Coupon rate'], rows: place.map((i, k) => [at(NAMES, k), String(at(set, i).n), at(set, i).c === 0 ? 'no coupon' : `${at(set, i).c}%`]) }],
      conventions: [YEARLY, MACAULAY],
      hints: ['Which bond has a duration that you can name without any sum?', 'For the same years, the higher coupon gives the shorter duration.'],
      working: [
        { title: 'No coupon', text: `Bond ${name(1)}: the duration is its life, ${short} years` },
        { title: 'The others', text: `Bond ${name(0)} has the same life but a coupon, so less than ${short} years (${y2(at(own, 0))}). Bonds ${name(2)} and ${name(3)} run for ${long} years: ${y2(at(own, 2))} with the coupon of ${high}%, ${y2(at(own, 3))} with ${low}%` },
      ],
      explanation: 'A longer life makes these durations longer, and a higher coupon makes them shorter. A bond without coupons has the full length of its life.',
      correct: say([0, 1, 2, 3]),
      errors: [
        err(say([0, 1, 3, 2]), 'Turned the effect of the coupon round for the long bonds.', 'A higher coupon brings more money early, so the duration is shorter.', true),
        err(say([1, 0, 2, 3]), 'Took the bond without coupons for the shortest.', `Its whole payment comes after ${short} years. The other one pays a part sooner.`),
        err(say(byCoupon), 'Went by the coupon alone.', `The years count more here: ${short} against ${long}.`),
      ],
    };
  }, 40),
  check(q) {
    const y = percents(q)[0] as number;
    return (q.prompt.tables?.[0]?.rows ?? [])
      .map((r) => ({ name: r[0] ?? '', d: macaulay(bondFlows((r[2] === 'no coupon' ? 0 : Number(r[2]?.replace('%', ''))) * 10, FACE, Number(r[1])), y) }))
      .sort((a, b) => a.d - b.d).map((x) => x.name).join(', ');
  },
});

// ---------------------------------------------------------------- c5

const ofPortfolio = figureTemplate({
  id: 'V22.duration-of-a-portfolio',
  conceptId: 'c5',
  difficulty: 'medium',
  format: YEARS_2,
  build(rng) {
    const count = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)].map((x) => x * 1000);
    const price = [rng.int(70, 92) * 10, rng.int(95, 112) * 10, rng.int(40, 65) * 10];
    const d = [rng.int(21, 39), rng.int(42, 64), rng.int(72, 110)].map((x) => x / 10);
    const v = count.map((x, i) => x * at(price, i));
    const answer = portfolioDuration(v, d);
    return {
      text: `${pickIssuer(rng)} holds three kinds of bonds, each with a face value of ${rupees(FACE)}. What is the duration of all its bonds together?`,
      tables: [{ head: ['Bond', 'Number', 'Price of one (₹)', 'Duration in years'], rows: d.map((x, i) => [at(['A', 'B', 'C'], i), plain(at(count, i)), plain(at(price, i)), dec(x, 1)]) }],
      conventions: ['All bonds have the same yield. Weigh the durations as is usual for a portfolio.'],
      hints: ['Which weight shows how much money is in each kind of bond today?'],
      working: [
        { title: 'Market values', text: `${v.map((x, i) => `${at(['A', 'B', 'C'], i)}: ${plain(at(count, i))} × ${plain(at(price, i))} = ${rupees(x)}`).join('; ')}. In all ${rupees(sumOf(v))}` },
        { title: 'Duration', text: `(${v.map((x, i) => `${plain(x)} × ${dec(at(d, i), 1)}`).join(' + ')}) ÷ ${plain(sumOf(v))} = ${y2(answer)}` },
      ],
      explanation: 'The duration of a portfolio is the average of its bonds, weighted by market value. The weights change as prices move and time passes.',
      answer,
      errors: keyed(rng, [
        err(portfolioDuration(count, d), 'Weighted by the number of bonds.', 'The bonds have different prices. What counts is the money in each kind.'),
        err(sumOf(d) / 3, 'Took the plain average.', 'The three kinds do not have the same worth.'),
        err(portfolioDuration(price, d), 'Weighted by the price of one bond.', 'The number of bonds matters as well.'),
        err(Math.max(...d), 'Took the longest duration.', 'The shorter bonds pull the average down.'),
        err(sumOf(d), 'Added the durations up.', 'An average lies between the shortest and the longest.'),
      ], 3),
    };
  },
  check(q) {
    const [n, p, d] = [1, 2, 3].map((k) => columnOf(q, k)) as [number[], number[], number[]];
    const v = n.map((x, i) => (x * at(p, i)) / 1000);
    return v.reduce((s, x, i) => s + x * at(d, i), 0) / sumOf(v);
  },
});

const mix = figureTemplate({
  id: 'V22.money-for-the-longer-bond',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const h = rng.int(4, 6);
    const y = rng.int(7, 11);
    const life = [rng.int(3, 4), rng.int(9, 16)] as const;
    const [a, b] = life.map((n) => roundTo(macaulay(bondFlows(rng.int(5, 12) * 10, FACE, n), y), 1)) as [number, number];
    const need = rng.int(6, 30) * 5_00_000;
    const f = pvFactor(y, h, 3);
    const total = near(need * f);
    const w = shareOfLonger(h, a, b);
    if (Math.abs(total * w - Math.floor(total * w) - 0.5) < 0.02 || Math.abs(w - 0.5) < 0.04 || w > 0.92 || b < h + 0.4) return null;
    return {
      text: `${pickIssuer(rng)} must pay ${rupees(need)} in ${h} years. It wants to buy bonds today that will be worth just this sum on that day, even if the market yield of ${y}% moves soon after the purchase. On offer are bond K, which runs for ${life[0]} years and has a duration of ${dec(a, 1)} years, and bond L, which runs for ${life[1]} years and has a duration of ${dec(b, 1)} years. Today, ₹ 1 due in ${h} years is worth ${factorText(f)}. How much money must go into **bond L**?`,
      conventions: [`Both bonds yield ${y}%, compounded once a year.`, MACAULAY, 'Round the answer to the nearest rupee.'],
      hints: ['How much money is needed in all today?', `The average duration, weighted by money, has to be ${h} years.`],
      working: [
        { title: 'Money needed today', text: `${rupees(need)} × ${factorText(f)} = ${rupees(total)}` },
        { title: 'Part for bond L', text: `(${h} − ${dec(a, 1)}) ÷ (${dec(b, 1)} − ${dec(a, 1)}) = ${dec(h - a, 1)} ÷ ${dec(b - a, 1)} = ${dec(w * 100, 1)}%` },
        { title: 'Money for bond L', text: `${rupees(total)} × ${dec(h - a, 1)} ÷ ${dec(b - a, 1)} = ${rupees(near(total * w))}` },
      ],
      explanation: `With an average duration of ${h} years, a loss on the price and a gain on coupons placed again roughly cancel out by the day of payment. The match has to be renewed as time passes and yields move.`,
      answer: near(total * w),
      errors: keyed(rng, [
        err(total * (1 - w), 'Gave the money for bond K.', `Bond L is the longer one. Its part is the distance from ${dec(a, 1)} to ${h} years.`),
        err(need * w, 'Split the sum of the last day.', `Today only ${rupees(total)} is needed.`),
        err((total * (h - life[0])) / (life[1] - life[0]), 'Matched the lives of the bonds instead of the durations.', 'Coupons make a bond shorter than its life.'),
        err(total / 2, 'Split the money in halves.', `This gives an average of ${dec((a + b) / 2, 2)} years.`),
        err((total * h) / (a + b), 'Divided the horizon by the sum of both durations.', 'The part follows from distances between durations.'),
      ], 2),
    };
  },
  check(q) {
    const total = near(at(amounts(q), 0) * grab(q, /years is worth (0\.\d+)/));
    const [a, b, h] = [grab(q, /K, .*? duration of ([\d.]+) years/), grab(q, /L, .*? duration of ([\d.]+) years/), grab(q, /in (\d+) years\. It/)];
    // K and L solve K + L = total and aK + bL = h × total.
    return near((total * (h - a)) / (b - a));
  },
});

const rebalance = figureTemplate({
  id: 'V22.money-to-move-after-a-year',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const h = rng.int(4, 6);
    const [a, b] = [rng.int(18, 30) / 10, rng.int(62, 92) / 10];
    const total = rng.int(30, 95) * 1_00_000;
    // A year ago the match was right; since then both durations have become shorter, but by less than a year.
    const old = shareOfLonger(h, a + 0.8, b + 0.4);
    const long = Math.round((total * old) / 50_000) * 50_000;
    const goal = h - 1;
    const now = (long * b + (total - long) * a) / total;
    const want = total * shareOfLonger(goal, a, b);
    const move = long - want;
    if (move < total * 0.02 || want < 0 || Math.abs(want - Math.floor(want) - 0.5) < 0.02) return null;
    return {
      text: `A year ago, ${pickIssuer(rng)} bought bonds to meet a payment ${h} years later. Now ${goal} years are left. The short bonds are worth ${rupees(total - long)} and have a duration of ${dec(a, 1)} years. The long bonds are worth ${rupees(long)} and have a duration of ${dec(b, 1)} years. For how much money must long bonds be sold and short ones bought, so that duration and horizon agree again?`,
      conventions: [MACAULAY, 'All bonds have the same yield. Leave out costs of dealing. Round the answer to the nearest rupee.'],
      hints: ['What is the average duration now, and what should it be?', 'Each rupee that is moved shortens the sum of money × duration by the gap between both durations.'],
      working: [
        { title: 'Average now', text: `(${plain(total - long)} × ${dec(a, 1)} + ${plain(long)} × ${dec(b, 1)}) ÷ ${plain(total)} = ${dec(now, 3)} years, but ${goal} years are left` },
        { title: 'Long bonds wanted', text: `${plain(total)} × (${goal} − ${dec(a, 1)}) ÷ (${dec(b, 1)} − ${dec(a, 1)}) = ${rupees(near(want))}` },
        { title: 'To be moved', text: `${rupees(long)} − ${rupees(near(want))} = ${rupees(long - near(want))}` },
      ],
      explanation: 'In a year the horizon comes nearer by a full year, but the durations shrink by less. So the bonds become too long in time, and a part has to be moved into shorter ones.',
      answer: long - near(want),
      errors: keyed(rng, [
        err(want, 'Gave the money that stays in long bonds.', `They are worth ${rupees(long)} now. Only the difference is sold.`),
        err(total * Math.abs(now - goal), 'Multiplied all money by the gap in years.', 'Divide by the gap between both durations as well.'),
        err(Math.abs(long - total * shareOfLonger(h, a, b)), `Kept the old horizon of ${h} years.`, `Only ${goal} years are left.`),
        err(Math.abs(long - total / 2), 'Made both parts equal.', `Half and half gives an average of ${dec((a + b) / 2, 2)} years.`),
        err((long * (now - goal)) / b, 'Shortened the long part alone.', 'The money that is sold goes into short bonds and counts there again.'),
      ], 2),
    };
  },
  check(q) {
    const [s, l] = amounts(q) as [number, number];
    const [a, b, goal] = [grab(q, /₹ [\d,]+ and have a duration of ([\d.]+) years\. The long/), grab(q, /long bonds are worth ₹ [\d,]+ and have a duration of ([\d.]+)/), grab(q, /Now (\d+) years are left/)];
    return near((s * (a - goal) + l * (b - goal)) / (b - a));
  },
});

export const timeTemplates: Template[] = [fromValues, couponBond, atPar, inOrder, ofPortfolio, mix, rebalance].map((t) => twoMarks(t as Template));
