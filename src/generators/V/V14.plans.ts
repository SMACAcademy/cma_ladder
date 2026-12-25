/** V14 templates on the implicit rate (c4), rent plans (c5) and leveraged leases (c7). */
import { interpolatedRate } from '@/engine/finance/investment';
import { balloon, firstOfPattern, hiddenRate, worth } from '@/engine/investment/leasing';
import type { Template } from '../api';
import {
  NEAREST, NO_TAX, PERCENT_0, PERCENT_2, RUPEES, annuities, annuity4, at, columnOf, computedTextTemplate, dec, err, f4, factors4, figureTemplate, keyed, near, onEdge, percents, pickLease, rateNear, readNumber, rupees, sum, sumsIn, table, tidy, twoMarks, yearly,
} from './V14.shared';

const RATE_TABLE = 'Take the rate whose factor in the table comes nearest.';
const spread = (r: number) => [r - 4, r - 2, r, r + 2, r + 4];

const implicit = figureTemplate({
  id: 'V14.rate-hidden-in-level-rents',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT_0,
  build(rng) {
    const u = pickLease(rng);
    const [r, n] = [rng.pick([10, 11, 12, 13, 14, 15, 16]), rng.pick([4, 5, 6])];
    const price = rng.step(6, 60, 1) * 1_00_000;
    const rent = near(price / annuity4(r, n) / 100) * 100;
    const t = annuities(spread(r), [n - 1, n]);
    const early = hiddenRate(price, Array.from({ length: n }, () => rent), 0, true);
    if (rateNear(t, n, price / rent) !== r) return null;
    return {
      text: `${u.lessor} buys a ${u.one} for ${rupees(price)} and lets it to ${u.firm} for ${n} years at ${rupees(rent)}, paid at the end of each year. It is worth nothing at the end. Which rate of interest is hidden in these rents?`,
      tables: [t],
      conventions: [NO_TAX, RATE_TABLE + ' Options are whole per cent.'],
      hints: ['Price ÷ rent gives an annuity factor. Look for it in the right row.'],
      working: [
        { title: 'Annuity factor', text: `${rupees(price)} ÷ ${rupees(rent)} = ${dec(price / rent, 4)}` },
        { title: 'Rate', text: `In the row for ${n} years, this is the factor at ${r}%` },
      ],
      explanation: `This is the implicit rate. At ${r}%, the rents are worth just the price. A lessee can compare it with the rate that a bank asks for.`,
      answer: r,
      errors: keyed(rng, [
        err(near((((rent * n - price) / n) * 100) / price), 'Spread the extra over the years and the whole price.', 'The money at work falls with each rent, so the true rate is higher.'),
        err(near((rent / price) * 100), 'Divided the rent by the price.', 'A rent also pays back a part of the price.'),
        err(near(early), 'Put the rents at the start of each year.', 'They are paid at the end.'),
        err(r - 2, 'Read the column to the left of the right one.', `The factor there is ${f4(annuity4(r - 2, n))}, which is too high.`),
        err(near(((rent * n - price) / price) * 100), 'Gave the extra of all years as a rate.', 'A rate belongs to one year.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, rent = NaN] = sumsIn(q.prompt.text);
    return rateNear(q.prompt.tables?.[0], Number(/for (\d) years/.exec(q.prompt.text)?.[1]), price / rent);
  },
});

/** The rate between two trials, on a straight line between their values. */
const between = (price: number, low: number, vLow: number, high: number, vHigh: number): number => interpolatedRate(low, vLow - price, high, vHigh - price);

const twoTrials = figureTemplate({
  id: 'V14.implicit-rate-between-two-trials',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const u = pickLease(rng);
    const [low, n] = [rng.int(9, 16), rng.pick([4, 5, 6])];
    const high = low + 2;
    const price = rng.step(8, 60, 1) * 1_00_000;
    const end = Math.round((price * rng.pick([0.1, 0.15, 0.2, 0.25])) / 10_000) * 10_000;
    const aim = low + 2 * rng.pick([0.15, 0.22, 0.3, 0.36, 0.64, 0.7, 0.78, 0.85]);
    const rent = near((price - end * (1 + aim / 100) ** -n) / ((1 - (1 + aim / 100) ** -n) / (aim / 100)) / 100) * 100;
    const [aLow, aHigh, fLow, fHigh] = [annuity4(low, n), annuity4(high, n), at(factors4(low, n), n - 1), at(factors4(high, n), n - 1)];
    const [rLow, rHigh, eLow, eHigh] = [near(rent * aLow), near(rent * aHigh), near(end * fLow), near(end * fHigh)];
    const [vLow, vHigh] = [rLow + eLow, rHigh + eHigh];
    const answer = tidy(between(price, low, vLow, high, vHigh));
    const share = (answer - low) / 2;
    if (vLow <= price || vHigh >= price || share < 0.1 || share > 0.9 || Math.abs(share - 0.5) < 0.1 || onEdge(answer * 100, rent * aLow, rent * aHigh, end * fLow, end * fHigh)) return null;
    return {
      text: `${u.lessor} buys a ${u.one} for ${rupees(price)} and lets it to ${u.firm} for ${n} years at ${rupees(rent)}, paid at the end of each year. After the lease, ${u.lessor} expects to sell the ${u.one} for ${rupees(end)}. Which rate is implicit in this lease? Try ${low}% and ${high}%, and go from one to the other in a straight line.`,
      tables: [table(['Rate', `Annuity factor for ${n} years`, `Factor for year ${n}`], [[`${low}%`, f4(aLow), f4(fLow)], [`${high}%`, f4(aHigh), f4(fHigh)]])],
      conventions: [NO_TAX, 'Round each present value to the nearest rupee.'],
      hints: ['What are rents and sale together worth at each of the two rates?', 'Which part of the way from one value to the other leads to the price?'],
      working: [
        { title: `At ${low}%`, text: `${rupees(rent)} × ${f4(aLow)} + ${rupees(end)} × ${f4(fLow)} = ${rupees(rLow)} + ${rupees(eLow)} = ${rupees(vLow)}, which is ${rupees(vLow - price)} above the price` },
        { title: `At ${high}%`, text: `${rupees(rent)} × ${f4(aHigh)} + ${rupees(end)} × ${f4(fHigh)} = ${rupees(rHigh)} + ${rupees(eHigh)} = ${rupees(vHigh)}, which is ${rupees(price - vHigh)} below it` },
        { title: 'In between', text: `${low}% + ${high - low}% × ${rupees(vLow - price)} ÷ ${rupees(vLow - vHigh)} = ${dec(answer, 2)}%` },
      ],
      explanation: 'A higher rate makes the same payments worth less. The price lies between the two values, so the implicit rate lies between the two rates, nearer to the one whose value is nearer to the price.',
      answer,
      errors: keyed(rng, [
        err(high - (answer - low), 'Counted the way from the wrong end.', `The gap of ${rupees(vLow - price)} belongs to ${low}%, so count from there.`),
        err((low + high) / 2, 'Took the middle of the two rates.', 'The price does not lie in the middle of the two values.'),
        err(low + (2 * (vLow - price)) / (price - vHigh), 'Divided one gap by the other.', 'Divide by the whole way between both values, and not by the rest of it.'),
        err(low - (2 * (vLow - price)) / (vLow - vHigh), `Went down from ${low}%.`, 'The value there is above the price, so the rate must be higher.'),
        err((rent / price) * 100, 'Divided the rent by the price.', 'A rent also pays back a part of the price.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, rent = NaN, end = NaN] = sumsIn(q.prompt.text);
    const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ rate: readNumber(r[0]), v: near(rent * readNumber(r[1])) + near(end * readNumber(r[2])) }));
    if (!a || !b) return NaN;
    // From the higher rate downwards.
    return tidy(b.rate - ((price - b.v) * (b.rate - a.rate)) / (a.v - b.v));
  },
});

const offers = computedTextTemplate({
  id: 'V14.cheapest-of-two-leases-and-a-loan',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const u = pickLease(rng);
    const [na, nb] = rng.pick([[3, 5], [4, 6], [5, 3], [6, 4]] as const);
    const mid = rng.pick([12, 14, 16]);
    const [ra, rb] = rng.shuffle([mid - 2, mid, mid + 2, mid + 4]).slice(0, 2) as [number, number];
    const bank = rng.pick([mid - 3, mid - 1, mid + 1]);
    const price = rng.step(6, 40, 1) * 1_00_000;
    const rents = [near(price / annuity4(ra, na) / 100) * 100, near(price / annuity4(rb, nb) / 100) * 100] as const;
    const table = annuities([mid - 4, mid - 2, mid, mid + 2, mid + 4], [3, 4, 5, 6].filter((y) => y === na || y === nb));
    if (rateNear(table, na, price / rents[0]) !== ra || rateNear(table, nb, price / rents[1]) !== rb) return null;
    const ways = [[ra, `Lease A, at ${ra}%`], [rb, `Lease B, at ${rb}%`], [bank, `The bank loan, at ${bank}%`]] as const;
    const best = [...ways].sort((x, y) => x[0] - y[0])[0] as readonly [number, string];
    // The lease with the smaller sum of rents looks cheapest to one who counts rupees.
    const sums = [rents[0] * na, rents[1] * nb] as const;
    const less = sums[0] < sums[1] ? 0 : 1;
    const flat = (((at(sums, less) - price) / (less === 0 ? na : nb)) * 100) / price;
    const trap = `Lease ${less === 0 ? 'A' : 'B'}, at ${dec(flat, 1)}%`;
    const naive = less === 0 ? ways[0][1] : ways[1][1];
    const wrong = [...ways.filter((w) => w[1] !== best[1]).map((w) => w[1]), trap];
    const key = naive !== best[1] ? naive : trap;
    return {
      text: `${u.firm} needs ${rupees(price)} to have a ${u.one}. Three offers are on the table:\n- **Lease A:** ${na} rents of ${rupees(rents[0])} at the end of each year.\n- **Lease B:** ${nb} rents of ${rupees(rents[1])} at the end of each year.\n- **Bank loan:** the full price at ${bank}% a year, in instalments at the end of each year.\n\nAfter the last payment of each offer, the ${u.one} belongs to the firm at no further cost. The firm pays no tax. Which finance is cheapest, and at which rate?`,
      tables: [table],
      conventions: [RATE_TABLE],
      hints: ['Find the rate hidden in each lease. The offers run for different times, so sums of rupees say little.'],
      working: [
        { title: 'Lease A', text: `${rupees(price)} ÷ ${rupees(rents[0])} = ${dec(price / rents[0], 4)}. For ${na} years: ${ra}%` },
        { title: 'Lease B', text: `${rupees(price)} ÷ ${rupees(rents[1])} = ${dec(price / rents[1], 4)}. For ${nb} years: ${rb}%` },
        { title: 'Bank', text: `${bank}%` },
      ],
      explanation: 'With the implicit rate, leases and loans of unlike length can be compared. A longer lease has a larger sum of rents, but the money is also used for longer.',
      correct: best[1],
      errors: wrong.map((s) => err(s, s === trap ? 'Spread the extra rupees over the years and the whole price.' : s === naive ? 'Chose the smaller sum of rents.' : 'Misread or misjudged the hidden rates.', s === trap ? 'The money at work falls with each rent, so the true rate is higher.' : `The rates are ${ra}% for lease A, ${rb}% for lease B and ${bank}% for the loan.`, s === key ? true : undefined)),
    };
  },
  check(q) {
    const [price = NaN, a = NaN, b = NaN] = sumsIn(q.prompt.text);
    const [na, nb] = [...q.prompt.text.matchAll(/(\d) rents of/g)].map((m) => Number(m[1])) as [number, number];
    const t = q.prompt.tables?.[0];
    const bank = Number(/price at (\d+)%/.exec(q.prompt.text)?.[1]);
    const all = [[rateNear(t, na, price / a), 'Lease A'], [rateNear(t, nb, price / b), 'Lease B'], [bank, 'The bank loan']] as [number, string][];
    const [r, name] = all.sort((x, y) => x[0] - y[0])[0] as [number, string];
    return `${name}, at ${r}%`;
  },
});

// ---------------------------------------------------------------- c5 plans

const stepped = figureTemplate({
  id: 'V14.first-of-the-rising-rents',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [rate, n, g] = [rng.pick([10, 12, 14, 15, 16]), rng.pick([3, 4]), rng.pick([5, 8, 10, 15, 20])];
    const price = rng.step(6, 60, 1) * 1_00_000;
    const f = factors4(rate, n);
    const pattern = Array.from({ length: n }, (_, i) => (1 + g / 100) ** i);
    const w = worth(pattern, f);
    const answer = near(firstOfPattern(price, pattern, f));
    const plus = Array.from({ length: n }, (_, i) => 1 + (g / 100) * i);
    return {
      text: `${u.lessor} lets a ${u.one} that costs ${rupees(price)} for ${n} years. Each rent is ${g}% higher than the one before, as the lessee expects to earn more from year to year. The lessor wants ${rate}% a year before tax, and nothing is left at the end. How high is the rent of year 1?`,
      tables: [yearly([rate], n)],
      conventions: ['Rents are paid at the end of each year. ' + NO_TAX, 'Do not round before the last step. Then round to the nearest rupee.'],
      hints: ['Call the first rent 1. How high are the others?'],
      working: [
        { title: 'Rents for each ₹ 1 of the first', text: pattern.map((x) => dec(x, n === 4 ? 6 : 4)).join(', ') },
        { title: 'Worth today', text: pattern.map((x, i) => `${dec(x, n === 4 ? 6 : 4)} × ${f4(at(f, i))}`).join(' + ') + ` = ${dec(w, 5)}` },
        { title: 'First rent', text: `${rupees(price)} ÷ ${dec(w, 5)} = ${rupees(answer)}` },
      ],
      explanation: `A plan with rising rents starts below the level rent and ends above it. In money of today both are worth ${rupees(price)}.`,
      answer,
      errors: keyed(rng, [
        err(near(price / sum(f)), 'Gave the level rent.', 'With rents that rise, the first one lies lower.'),
        err(near(price / worth(plus, f)), 'Raised each rent by the same sum.', `${g}% is taken on the rent of the year before, so the steps grow.`),
        err(near(price / sum(pattern)), 'Did not discount the rents.', 'The lessor waits for the later ones.'),
        err(near((price / w) * (pattern.at(-1) ?? 1)), 'Gave the last rent.', 'The first one is asked for.'),
      ], 2),
    };
  },
  check(q) {
    const [g] = percents(q) as [number];
    const f = columnOf(q.prompt.tables?.[0]);
    // From the last rent back to the first.
    const w = f.reduceRight((acc, x, i) => x / (i === 0 ? 1 : at(f, i - 1)) * (1 + acc * (1 + g / 100)), 0);
    return near((sumsIn(q.prompt.text)[0] ?? NaN) / w);
  },
});

const ratio = figureTemplate({
  id: 'V14.rents-in-a-fixed-ratio',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const rate = rng.pick([10, 12, 14, 15, 16]);
    const pattern = rng.pick([[4, 3, 2, 1], [5, 4, 3, 2], [3, 2, 1], [4, 3, 2], [1, 2, 3], [1, 2, 3, 4], [5, 3, 2]] as const);
    const n = pattern.length;
    const y = rng.int(1, n);
    const price = rng.step(6, 60, 1) * 1_00_000;
    const f = factors4(rate, n);
    const w = worth(pattern, f);
    const share = at(pattern, y - 1);
    const answer = near((price / w) * share);
    return {
      text: `${u.lessor} lets a ${u.one} that costs ${rupees(price)}. The rents at the ends of years 1 to ${n} shall stand in the ratio ${pattern.join(' : ')}, to fit the cash that the lessee expects. The lessor wants ${rate}% a year before tax, and nothing is left at the end. How high is the rent of year ${y}?`,
      tables: [yearly([rate], n)],
      conventions: [NO_TAX, 'Do not round before the last step. Then round to the nearest rupee.'],
      hints: ['What is one part of the ratio worth in money of today, over all years?'],
      working: [
        { title: 'All parts in money of today', text: `${pattern.map((p, i) => `${p} × ${f4(at(f, i))}`).join(' + ')} = ${f4(w)}` },
        { title: 'One part', text: `${rupees(price)} ÷ ${f4(w)} = ${rupees(price / w)}` },
        { title: `Year ${y}`, text: `× ${share} = ${rupees(answer)}` },
      ],
      explanation: 'The ratio fixes the shape of the plan, and the wanted return fixes its size. High rents at the start suit an asset that earns most when it is new. They also lower the risk of the lessor.',
      answer,
      errors: keyed(rng, [
        err(near((price / sum(pattern)) * share), 'Shared out the price without interest.', 'The lessor has to wait for the rents, so each part needs its factor.'),
        err(near(price / sum(f)), 'Gave the level rent.', 'The rents are not equal here.'),
        err(near(((price / w) * share) / at(f, y - 1)), 'Divided by the factor once more.', 'The waiting is in the sum of the parts already.'),
        err(near((price / w) * at(pattern, n - y)), 'Read the ratio from the wrong end.', `The first number of the ratio belongs to year 1.`),
        err(near((price / w) * share * at(f, y - 1)), 'Gave what the rent is worth today.', `The sum paid at the end of year ${y} is asked for.`),
      ], 2),
    };
  },
  check(q) {
    const f = columnOf(q.prompt.tables?.[0]);
    const parts = (/ratio ([\d : ]+),/.exec(q.prompt.text)?.[1] ?? '').split(':').map(Number);
    const share = at(parts, Number(/rent of year (\d)/.exec(q.prompt.text)?.[1]) - 1);
    return near(((sumsIn(q.prompt.text)[0] ?? NaN) * share) / parts.reduce((s, p, i) => s + p * at(f, i), 0));
  },
});

const last = figureTemplate({
  id: 'V14.large-payment-at-the-end',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [rate, n] = [rng.pick([10, 12, 14, 15, 16]), rng.pick([4, 5])];
    const price = rng.step(6, 60, 1) * 1_00_000;
    const f = factors4(rate, n);
    const rent = Math.round(((price / sum(f)) * rng.pick([0.4, 0.5, 0.6, 0.7])) / 5000) * 5000;
    const rents = Array.from({ length: n - 1 }, () => rent);
    const answer = near(balloon(price, rents, f));
    const [paid, lf] = [rent * sum(f.slice(0, -1)), at(f, n - 1)];
    return {
      text: `${u.lessor} lets a ${u.one} that costs ${rupees(price)}. As the lessee is short of cash, the rents of years 1 to ${n - 1} are only ${rupees(rent)} each. One large rent in year ${n} makes up for this. The lessor wants ${rate}% a year before tax, and nothing is left at the end. How high is the rent of year ${n}?`,
      tables: [yearly([rate], n)],
      conventions: ['Rents are paid at the end of each year. ' + NO_TAX, NEAREST],
      hints: ['How much of the price is covered by the small rents, in money of today?'],
      working: [
        { title: 'Small rents', text: `${rupees(rent)} × ${f4(sum(f.slice(0, -1)))} = ${rupees(paid)}` },
        { title: 'Not yet covered', text: `${rupees(price)} - ${rupees(paid)} = ${rupees(price - paid)}` },
        { title: `In money of year ${n}`, text: `÷ ${f4(lf)} = ${rupees(answer)}` },
      ],
      explanation: 'A plan with a large last payment is called ballooned. It spares the lessee’s cash at first. The lessor takes the risk that the large sum cannot be paid.',
      answer,
      errors: keyed(rng, [
        err(near(price - paid), 'Did not add interest up to the last year.', `The gap is money of today, but it is paid at the end of year ${n}.`),
        err(near(price - rent * (n - 1)), 'Added and took off sums of different years.', 'Discount the small rents first.'),
        err(near((price - rent * (n - 1)) / lf), 'Did not discount the small rents.', 'They too come later than the price is paid.'),
        err(near(price / lf), 'Left out the small rents.', 'They cover a part of the price.'),
        err(near((price - rent * sum(f.slice(1))) / lf), 'Discounted each small rent by a year too much.', 'The first one falls at the end of year 1.'),
        err(near((price - rent * sum(f)) / lf), `Counted a small rent in year ${n} as well.`, `In year ${n} only the large rent is paid.`),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, rent = NaN] = sumsIn(q.prompt.text);
    const f = columnOf(q.prompt.tables?.[0]);
    const lf = f.at(-1) ?? NaN;
    return near((price - rent * (sum(f) - lf)) / lf);
  },
});

const deferred = figureTemplate({
  id: 'V14.rents-that-start-late',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [rate, n, free] = [rng.pick([10, 12, 14, 15, 16]), rng.pick([4, 5]), rng.pick([1, 2])];
    const price = rng.step(6, 60, 1) * 1_00_000;
    const f = factors4(rate, n);
    const late = sum(f.slice(free));
    const answer = near(price / late);
    const years = free === 1 ? 'year 1' : 'years 1 and 2';
    return {
      text: `${u.firm} needs time to build up its trade, so ${u.lessor} asks for no rent in ${years}. From year ${free + 1} to year ${n} the same rent is paid at the end of each year. The ${u.one} costs ${rupees(price)} and is worth nothing after year ${n}. The lessor wants ${rate}% a year before tax. How high is each rent?`,
      tables: [yearly([rate], n)],
      conventions: [NO_TAX, NEAREST],
      hints: ['Which factors belong to the years in which rent is paid?'],
      working: [
        { title: 'Factors of the rents', text: `${f.slice(free).map(f4).join(' + ')} = ${f4(late)}` },
        { title: 'Rent', text: `${rupees(price)} ÷ ${f4(late)} = ${rupees(answer)}` },
      ],
      explanation: `The time without rent is not a gift: interest runs on and is paid through higher rents later. A level plan over all ${n} years would ask for ${rupees(price / sum(f))}.`,
      answer,
      errors: keyed(rng, [
        err(near(price / sum(f)), `Spread the price over all ${n} years.`, `Nothing is paid in ${years}.`),
        err(near(price / sum(f.slice(0, n - free))), 'Took the factors of the first years.', `The rents fall in years ${free + 1} to ${n}, so they are worth less.`),
        err(near(price / sum(f.slice(free + 1))), 'Let the rents begin a year too late.', `Rent is paid from year ${free + 1} on.`),
        err(near((price / late) * (1 + rate / 100) ** free), 'Added interest for the free time once more.', 'The factors of the later years hold it already.'),
        err(near(price / (n - free)), 'Shared out the price without interest.', 'The lessor waits for its money.'),
        err(near(price / sum(f.slice(free - 1, n - 1))), 'Let the rents begin a year too early.', `The first rent falls at the end of year ${free + 1}.`),
      ], 2),
    };
  },
  check(q) {
    const f = columnOf(q.prompt.tables?.[0]);
    const first = Number(/From year (\d)/.exec(q.prompt.text)?.[1]);
    return near((sumsIn(q.prompt.text)[0] ?? NaN) / f.reduce((s, x, i) => (i + 1 >= first ? s + x : s), 0));
  },
});

// ---------------------------------------------------------------- c7 leveraged

const equity = figureTemplate({
  id: 'V14.return-on-the-lessors-own-money',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT_0,
  build(rng) {
    const u = pickLease(rng);
    const n = rng.pick([4, 5]);
    const [lend, r, share] = [rng.pick([8, 9, 10, 12]), rng.pick([14, 16, 18, 20, 22, 24]), rng.pick([60, 70, 75, 80])];
    const price = rng.step(20, 200, 10) * 1_00_000;
    const loan = (price * share) / 100;
    const inst = near(loan / annuity4(lend, n));
    const own = price - loan;
    const rent = near((inst + own / annuity4(r, n)) / 100) * 100;
    const t = annuities(spread(r), [n]);
    if (r - lend < 4 || rateNear(t, n, own / (rent - inst)) !== r) return null;
    const whole = hiddenRate(price, Array.from({ length: n }, () => rent));
    return {
      text: `${u.lessor} buys a ${u.one} for ${rupees(price)}. A bank lends ${share}% of this at ${lend}%, to be paid back in ${n} instalments of ${rupees(inst)} at the end of each year. The rent is ${rupees(rent)} at the end of each of the ${n} years, and nothing is left at the end. What does the lessor earn a year on its own money?`,
      tables: [t],
      conventions: [NO_TAX, RATE_TABLE + ' Options are whole per cent.'],
      hints: ['How much did the lessor pay itself? How much is left to it each year?'],
      working: [
        { title: 'Own money', text: `${rupees(price)} × ${100 - share}% = ${rupees(own)}` },
        { title: 'Left each year', text: `${rupees(rent)} - ${rupees(inst)} = ${rupees(rent - inst)}` },
        { title: 'Annuity factor', text: `${rupees(own)} ÷ ${rupees(rent - inst)} = ${dec(own / (rent - inst), 4)}. For ${n} years: ${r}%` },
      ],
      explanation: `The whole lease earns only ${dec(whole, 1)}%, but the bank is content with ${lend}%. The rest goes to the lessor’s small share. If the lessee fails to pay, this small share is also the first to be lost.`,
      answer: r,
      errors: keyed(rng, [
        err(near(whole), 'Gave the rate of the whole lease.', 'The bank has its fixed part. The question is what is left for the lessor’s own money.'),
        err(near(((rent - inst) * 100) / own), 'Divided the yearly surplus by the lessor’s money.', 'The surplus also pays this money back.'),
        err(r - 2, 'Read the column to the left of the right one.', `The factor there is ${f4(annuity4(r - 2, n))}, which is too high.`),
        err(near(((((rent - inst) * n - own) / n) * 100) / own), 'Spread the extra over the years and the whole of its money.', 'The money at work falls with each payment.'),
        err(near(hiddenRate(own, Array.from({ length: n }, () => rent - inst), 0, true)), 'Put the payments at the start of each year.', 'Rents and instalments are paid at the end.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, inst = NaN, rent = NaN] = sumsIn(q.prompt.text);
    const n = Number(/in (\d) instalments/.exec(q.prompt.text)?.[1]);
    return rateNear(q.prompt.tables?.[0], n, tidy((price * (100 - at(percents(q), 0))) / 100) / (rent - inst));
  },
});

const leveragedRent = figureTemplate({
  id: 'V14.rent-of-a-leveraged-lease',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const n = rng.pick([4, 5]);
    const [lend, r, share] = [rng.pick([8, 9, 10, 12]), rng.pick([16, 18, 20, 24]), rng.pick([60, 70, 75, 80])];
    const price = rng.step(20, 200, 10) * 1_00_000;
    const loan = (price * share) / 100;
    const [al, ar] = [annuity4(lend, n), annuity4(r, n)];
    const [x, y] = [loan / al, (price - loan) / ar];
    const answer = near(x + y);
    const mix = tidy((lend * share + r * (100 - share)) / 100);
    return {
      text: `${u.lessor} wants to buy a ${u.one} for ${rupees(price)} and let it for ${n} years. A bank lends ${share}% of the price at ${lend}% a year, paid back in equal instalments at the end of each year. On its own money the lessor wants ${r}% a year. Nothing is left at the end. Which level rent, paid at the end of each year, serves both?`,
      tables: [annuities([lend, r], [n])],
      conventions: [NO_TAX, NEAREST],
      hints: ['What does the bank need each year? What does the lessor need on top?'],
      working: [
        { title: 'For the bank', text: `${rupees(loan)} ÷ ${f4(al)} = ${rupees(x)}` },
        { title: 'For the lessor', text: `${rupees(price - loan)} ÷ ${f4(ar)} = ${rupees(y)}` },
        { title: 'Rent', text: `${rupees(x)} + ${rupees(y)} = ${rupees(answer)}` },
      ],
      explanation: 'Two givers of money have two rates, so each part gets its own annuity factor. The more of the price the bank lends, the lower the rent can be, as its money is cheaper.',
      answer,
      errors: keyed(rng, [
        err(near(price / ar), 'Asked for the lessor’s rate on the whole price.', `The bank is content with ${lend}% on its part.`),
        err(near(price / al), 'Asked for the bank’s rate on the whole price.', `The lessor wants ${r}% on its own money.`),
        err(near((price - loan) / al + loan / ar), 'Exchanged the two parts.', `${share}% comes from the bank.`),
        err(near(price / n + (price * mix) / 100), 'Added interest on the full price to an equal part of it.', 'The money at work falls from year to year.'),
      ], 3),
    };
  },
  check(q) {
    const [share] = percents(q) as [number];
    const [al, ar] = (q.prompt.tables?.[0]?.rows[0] ?? []).slice(1).map(Number) as [number, number];
    const price = sumsIn(q.prompt.text)[0] ?? NaN;
    return near((price * (share / al + (100 - share) / ar)) / 100);
  },
});

export const planTemplates: Template[] = [implicit, twoTrials, offers, stepped, ratio, last, deferred, equity, leveragedRent].map((t) => twoMarks(t as Template));
