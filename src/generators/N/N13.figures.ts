/**
 * N13 figure templates: what doubling costs, the rate from records that are no doubling apart, batches of unequal size, the unit
 * that comes next, a contract that is broken off, a supplier's price, a break, new people, and a standard that forgot learning.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { learningIndex } from '@/engine/costing/learning';
import type { Template } from '../api';
import { signedTemplate } from '../C/C40.shared';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, val } from '../C/costing.shared';
import { dec, keyed, pickFirm, retry, twoMarks, whole, wholeSlips } from '../K/K22.shared';
import { MODEL, SERIES, SMALL, clean, f3, factor, hoursFor, isClean, setUp } from './N13.shared';

const HOURS = { dp: 0, text: (n: number) => `${count(n)} hours`, roundingNote: 'Hours in the options are rounded to the nearest whole hour.' };
const TENTHS = { dp: 1, text: (n: number) => `${dec(n, 1)} hours`, roundingNote: 'Hours in the options are rounded to one decimal.' };
const SHARE = { dp: 0, text: (n: number) => `${n}%`, roundingNote: 'Shares in the options are rounded to whole per cent.' };
const hrs = (x: number) => `${count(clean(x))} hours`;
/** Slips given as whole hours. */
const near = (es: CommonError<number>[]): CommonError<number>[] => es.map((e) => ({ ...e, value: Math.round(e.value) }));
const factors = (xs: readonly number[], rate: number) => table(['Units made', 'Factor'], xs.map((x) => [String(x), f3(factor(x, rate))]), `Average time as a part of the first time, ${rate}% curve`);
const fOf = (q: McqQuestion, x: number) => val(q, String(x));
/** '640' or '142.5', with no idle zeros. */
const short = (x: number) => { const [a = '0', b] = String(clean(Math.round(x * 100) / 100)).split('.'); return `${count(Number(a))}${b ? `.${b}` : ''}`; };
const TABLE = 'Use the factors of the table.';

// ---------------------------------------------------------------- the curve

const extraShare = figureTemplate({
  id: 'N13.more-hours-for-twice-the-output',
  conceptId: 'c1',
  difficulty: 'easy',
  format: SHARE,
  build(rng) {
    const p = rng.pick(SERIES);
    const rate = rng.pick([70, 75, 80, 85, 90, 95]);
    const made = rng.pick([20, 30, 40, 50, 60, 80]);
    return {
      text: `${pickFirm(rng)} has built ${made} ${p[1]} on a learning curve of ${rate}%. It now gets an order for ${made} more, for the same team. By what percentage will the **total hours** worked on these ${p[1]} rise?`,
      conventions: [MODEL],
      hints: ['Take 100 hours as the total so far. What happens to the number, and what to the average?'],
      working: [
        { title: 'Number', text: 'doubles: × 2' },
        { title: 'Average', text: `falls to ${rate}%: × ${dec(rate / 100, 2)}` },
        { title: 'Total', text: `2 × ${dec(rate / 100, 2)} = ${dec((2 * rate) / 100, 2)}, so ${2 * rate - 100}% more` },
      ],
      explanation: `${2 * rate - 100}%. The second ${made} need ${2 * rate - 100}% of the hours of the first ${made}. This holds at each doubling, whatever the first unit took.`,
      answer: 2 * rate - 100,
      errors: keyed(rng, [
        err(rate, 'Took the learning rate itself.', 'The average of all units falls to this percentage. The new units must pull it down, so they need less.'),
        err(100, 'Left learning out.', 'Twice the units would mean twice the hours only without learning.'),
        err(100 - rate, 'Took the fall of the average.', `The average falls by ${100 - rate}%, but twice as many units are made.`),
        err(rate / 2, 'Halved the rate.', 'Double the number, and multiply it by the new average.'),
        err(2 * rate, 'Gave the new total and not the rise.', 'The total of 100% was there before.'),
      ], 2),
    };
  },
  check: (q) => { const r = (percents(q)[0] ?? NaN) / 100; return 100 * (2 * r - 1); },
});

const lots = figureTemplate({
  id: 'N13.wages-for-a-number-of-lots',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const { rate } = setUp(rng);
    const first = rng.step(100, 900, 50);
    const x = rng.pick([3, 5, 6, 7]);
    const lot = rng.pick([10, 20, 25, 50]);
    const wage = rng.step(120, 260, 20);
    const f = factor(x, rate);
    if (!whole(first * f * x)) return null;
    const answer = hoursFor(first, x, rate) * wage;
    const thing = rng.pick(['chandeliers', 'saddles', 'costumes', 'lifeboat sails', 'violin cases', 'flight suits']);
    return {
      text: `${pickFirm(rng)} makes ${thing} in lots of ${lot}. The first lot took ${hrs(first)}. A learning curve of ${rate}% holds, and for ${x} lots the factor of the curve is ${f3(f)}. An hour costs ${rupees(wage)} in wages. What will the wages for the **first ${x * lot} ${thing}** be?`,
      conventions: [MODEL, 'The curve is counted in lots. The factor gives the average time as a part of the time of the first lot.'],
      hints: ['What does the factor give: a total or an average?', `How many lots are ${x * lot} pieces?`],
      working: [
        { title: 'Average for a lot', text: `${count(first)} × ${f3(f)} = ${short(clean(first * f))} hours` },
        { title: `Total for ${x} lots`, text: `× ${x} = ${hrs(first * f * x)}` },
        { title: 'Wages', text: `× ${rupees(wage)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The first hours were counted for a lot, so the curve runs in lots as well. ${x * lot} pieces are ${x} lots.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(Math.round(first * f * wage), 'Stopped at the average.', `It is the time of one lot. ${x} lots are made.`),
        err(first * x * wage, 'Left learning out.', 'Only the first lot takes the full time.'),
        err(Math.round((first + (x - 1) * first * f) * wage), 'Gave the average to all lots after the first.', 'The average contains the first lot already.'),
        err(Math.round(first * x * (rate / 100) ** (x - 1) * wage), 'Lowered the time at each further lot.', 'The rate belongs to a doubling and not to one more lot.'),
        err(Math.round((first * x * rate * wage) / 100), 'Lowered the time once only.', `From 1 to ${x} lots there is more than one doubling.`),
      ]), 2),
    };
  }),
  check: (q) => (amounts(q)[0] ?? NaN) * grab(q, /first lot took ([\d,]+)/) * grab(q, /curve is ([\d.]+)\. An/) * grab(q, /for (\d+) lots the factor/),
});

const shortfall = figureTemplate({
  id: 'N13.money-missing-at-the-first-delivery',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const n = rng.pick([4, 8]);
    const cost = rng.step(150, 400, 25);
    const avg = clean(first * (rate / 100) ** Math.log2(n));
    if (!whole(avg)) return null;
    const answer = (first - avg) * cost;
    return {
      text: `${pickFirm(rng)} builds ${n} ${p[1]} for one customer. The first one takes ${hrs(first)}, and a learning curve of ${rate}% holds. Wages and other cost of an hour are ${rupees(cost)}, paid at once. The price of a ${p[0]} covers its material and the **average** cost of the hours for all ${n}. The customer pays for each one on delivery. How much money for the hours is still missing when the first one has been paid for?`,
      conventions: [MODEL, 'The price holds no profit. Material is paid for by the customer’s price in full.'],
      hints: ['What do the hours of the first one cost, and what does the price give for them?'],
      working: [
        { title: `Average of ${n}`, text: `${count(first)} × ${`${rate}% × `.repeat(Math.log2(n)).slice(0, -3)} = ${hrs(avg)}` },
        { title: 'Hours not covered', text: `${count(first)} − ${count(avg)} = ${hrs(first - avg)}` },
        { title: 'Money', text: `× ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The later ones bring it back, as they take fewer hours than the average. Until then the firm needs this money from elsewhere. An advance from the customer would help.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(first * cost, 'Took the whole cost of the first one.', 'The price covers the average hours.'),
        err(avg * cost, 'Gave what the price covers.', 'The question asks for what is missing.'),
        err((first * (100 - rate) * cost) / 100, 'Lowered the average once only.', `From 1 to ${n} there are ${Math.log2(n)} doublings.`),
        err((first - avg) * cost * n, `Counted the gap ${n} times.`, 'The later ones take fewer hours than the first.'),
        err((first * (1 - rate / 100) * n * cost) / 2, 'Took off the same hours at each unit.', 'The average falls at each doubling.'),
      ]), 2),
    };
  }),
  check: (q) => grab(q, /first one takes ([\d,]+)/) * (amounts(q)[0] ?? NaN) * (1 - ((percents(q)[0] ?? NaN) / 100) ** Math.log2(grab(q, /builds (\d+) /))),
});

// ---------------------------------------------------------------- the rate from data

const twoSteps = figureTemplate({
  id: 'N13.rate-over-two-doublings',
  conceptId: 'c2',
  difficulty: 'easy',
  format: SHARE,
  build: retry((rng) => {
    const p = rng.pick(SERIES);
    const r = rng.pick([70, 75, 80, 85, 90, 95]);
    const n = rng.pick([5, 10, 15, 20, 25]);
    const avg = rng.pick([100, 200, 400, 800]);
    const later = (avg * r * r) / 10_000;
    if (!whole(later * 4 * n)) return null;
    const t1 = avg * n;
    const t2 = clean(later * 4 * n);
    return {
      text: `The first ${n} ${p[1]} of ${pickFirm(rng)} took ${hrs(t1)} in all. When ${4 * n} were finished, ${hrs(t2)} had been worked on them, those of the first ${n} included. Which **learning rate** do these records show?`,
      conventions: [MODEL],
      hints: ['Work out both averages.', `How often does the number double from ${n} to ${4 * n}?`],
      working: [
        { title: 'Averages', text: `${count(t1)} ÷ ${n} = ${count(avg)}, and ${count(t2)} ÷ ${4 * n} = ${short(later)}` },
        { title: 'Ratio', text: `${short(later)} ÷ ${count(avg)} = ${dec(later / avg, 4)}` },
        { title: 'Two doublings', text: `rate × rate = ${dec(later / avg, 4)}, so the rate is ${r}%` },
      ],
      explanation: `${r}%. The number has doubled twice, so the ratio of the averages holds the rate twice. Take the square root.`,
      answer: r,
      errors: keyed(rng, near([
        err((100 * later) / avg, 'Took the ratio of the averages for the rate.', 'It holds two doublings. Take the square root.'),
        err((50 * later) / avg, 'Halved the ratio.', 'Two doublings multiply. Take the square root.'),
        err(100 - (100 - (100 * later) / avg) / 2, 'Shared out the fall evenly over two doublings.', 'Each fall is measured on the average before it.'),
        err((100 * (t2 - t1)) / (3 * n) / avg, 'Compared the later units with the first ones.', 'The rate speaks of the average of all units so far.'),
        err((100 * t1) / (t2 - t1), 'Compared the hours and not the averages.', 'Divide the hours by the units first.'),
      ]), 3),
    };
  }),
  check: (q) => {
    const [, n1 = NaN, t1 = NaN, n2 = NaN, t2 = NaN] = (/first (\d+) .*? took ([\d,]+) hours in all\. When (\d+) were finished, ([\d,]+) hours/.exec(q.prompt.text) ?? []).map((x) => Number(x.replace(/,/g, '')));
    return Math.round(100 * Math.sqrt(t2 / n2 / (t1 / n1)));
  },
});

const logOf = (x: number) => Math.round(Math.log10(x) * 10_000) / 10_000;
const signed4 = (x: number) => dec(x, 4).replace('-', '−');
/** Rate that belongs to two logs, worked out as a learner would do it. */
const fromLogs = figureTemplate({
    id: 'N13.rate-from-the-logs',
    conceptId: 'c2',
    difficulty: 'medium',
    format: SHARE,
    build: retry((rng) => {
      const { p, first } = setUp(rng);
      const r = rng.pick([70, 75, 80, 85, 90]);
      const x = rng.pick([3, 5, 6, 7, 9, 10, 12, 14]);
      const total = Math.round(first * x * x ** learningIndex(r));
      const ratio = total / x / first;
      const b = logOf(ratio) / logOf(x);
      if (Math.abs(100 * 10 ** (b * 0.301) - r) > 0.2) return null;
      const doublings = Math.log2(x);
      return {
        text: `The first ${p[0]} of ${pickFirm(rng)} took ${hrs(first)}. After ${x} of them ${hrs(total)} have been worked in all. The average is thus ${dec(ratio, 4)} of the first time. Which **learning rate** do the records show, to the nearest whole per cent?`,
        conventions: [MODEL, 'Average time = first time × x to the power b, and b = log of the rate ÷ log of 2.', `Logs: log ${dec(ratio, 4)} = ${signed4(logOf(ratio))}; log ${x} = ${dec(logOf(x), 4)}; log 2 = 0.3010. Antilogs: ${[70, 75, 80, 85, 90].map((k) => `${signed4(logOf(k / 100))} gives ${dec(k / 100, 2)}`).join('; ')}.`],
        hints: [`log ${dec(ratio, 4)} = b × log ${x}.`, 'With b, find the log of the rate.'],
        working: [
          { title: 'Index', text: `${signed4(logOf(ratio))} ÷ ${dec(logOf(x), 4)} = ${dec(b, 3).replace('-', '−')}` },
          { title: 'Log of the rate', text: `${dec(b, 3).replace('-', '−')} × 0.3010 = ${signed4(b * 0.301)}` },
          { title: 'Antilog', text: `${dec(r / 100, 2)}, so ${r}%` },
        ],
        explanation: `${r}%. ${x} is no doubling of 1, so the ratio of the averages is not the rate. The logs turn it into one, for any two records.`,
        answer: r,
        errors: keyed(rng, near([
          err(100 * ratio, 'Took the fall since the first one for the rate.', `From 1 to ${x} the number doubles more than once.`),
          err(100 - (100 * (1 - ratio)) / doublings, 'Spread the fall evenly over the doublings.', 'Each fall is measured on the average before it.'),
          err((100 * (total - first)) / (x - 1) / first, 'Compared the later ones with the first.', 'The rate speaks of the average of all, the first one included.'),
          err(100 * ratio ** (1 / x), `Took the root for ${x} steps.`, 'The rate belongs to doublings and not to units.'),
        ]), 3),
      };
    }),
    check: (q) => {
      const [first, x, total] = [grab(q, /took ([\d,]+) hours\. After/), grab(q, /After (\d+) of them/), grab(q, /of them ([\d,]+) hours have/)];
      return Math.round(100 * 2 ** (Math.log(total / x / first) / Math.log(x)));
    },
  });

// ---------------------------------------------------------------- batches and single units

const unequal = figureTemplate({
  id: 'N13.hours-of-the-middle-batch',
  conceptId: 'c3',
  difficulty: 'medium',
  format: HOURS,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const [a, b, c] = [rng.int(2, 6), rng.int(3, 8), rng.int(2, 6)];
    const [x, y, z] = [a, a + b, a + b + c];
    const T = (n: number) => hoursFor(first, n, rate);
    if (a === b || !isClean(T(x), T(y), T(z))) return null;
    const answer = T(y) - T(x);
    return {
      text: `${pickFirm(rng)} builds ${p[1]} for three customers, one batch after the other: ${a}, then ${b}, then ${c}. The same team builds all of them without a break. The first ${p[0]} takes ${hrs(first)}, and a learning curve of ${rate}% holds. How many hours does the **second batch** need?`,
      tables: [factors([a, b, y, z].filter((v, i, all) => all.indexOf(v) === i).sort((m, n) => m - n), rate)],
      conventions: [MODEL, TABLE],
      hints: ['How many have been made before the second batch, and how many after it?'],
      working: [
        { title: `First ${y}`, text: `${count(first)} × ${f3(factor(y, rate))} × ${y} = ${hrs(T(y))}` },
        { title: `First ${x}`, text: `${count(first)} × ${f3(factor(x, rate))} × ${x} = ${hrs(T(x))}` },
        { title: 'Second batch', text: `${count(T(y))} − ${count(T(x))} = ${hrs(answer)}` },
      ],
      explanation: `${hrs(answer)}. The size of a batch does not tell its hours. What counts is where it lies on the curve: here from number ${x + 1} to number ${y}.`,
      answer,
      errors: keyed(rng, near([
        err(T(b), `Treated the ${b} as if they were the first.`, `${a} have been made before.`),
        err(first * factor(y, rate) * b, `Took the average of all ${y}.`, 'It contains the slow first ones.'),
        err(first * factor(b, rate) * b * (rate / 100), 'Lowered the hours of the batch by the learning rate.', 'The rate belongs to a doubling of the total and not to a new batch.'),
        err(T(z) - T(y), 'Worked out the third batch.', `The second one ends with number ${y}.`),
        err(T(y), 'Gave the hours of both batches.', 'Take off those of the first.'),
      ]), 3),
    };
  }),
  check: (q) => {
    const [, a = NaN, b = NaN] = (/other: (\d+), then (\d+), then/.exec(q.prompt.text) ?? []).map(Number);
    const first = grab(q, /takes ([\d,]+) hours, and/);
    return first * ((a + b) * fOf(q, a + b) - a * fOf(q, a));
  },
});

const nextUnit = figureTemplate({
  id: 'N13.what-the-next-unit-takes',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TENTHS,
  build: retry((rng) => {
    const p = rng.pick(SMALL);
    const rate = rng.pick([70, 75, 80, 85, 90]);
    const b = Math.round(learningIndex(rate) * 1000) / 1000;
    const n = rng.step(100, 400, 50);
    const avg = rng.step(20, 90, 2);
    const answer = avg * (1 + b);
    // No answer may lie just between two tenths.
    if (Math.abs(((answer * 10) % 1) - 0.5) < 0.02) return null;
    return {
      text: `${pickFirm(rng)} has built ${n} ${p[1]} on a learning curve of ${rate}%. The average for all ${n} is ${avg} hours. About how many hours does the **next one** take?`,
      conventions: [MODEL, `The index of the curve is b = −${dec(-b, 3)}. After many units, the time of a single one is close to (1 + b) × the average of all so far.`],
      hints: ['Put the negative index into the bracket.'],
      working: [
        { title: 'Bracket', text: `1 − ${dec(-b, 3)} = ${dec(1 + b, 3)}` },
        { title: 'Next one', text: `${dec(1 + b, 3)} × ${avg} = ${dec(answer, 1)} hours` },
      ],
      explanation: `About ${dec(answer, 1)} hours. The average moves slowly, as it still holds the hours of the first ones. Who plans or prices the next one at ${avg} hours plans too many.`,
      answer: Math.round(answer * 10) / 10,
      errors: keyed(rng, [
        err(avg, 'Took the average for the next one.', 'The next one takes less, or the average would not fall.'),
        err((avg * rate) / 100, 'Lowered the average by the learning rate.', 'This is the average after a doubling, and not one more unit.'),
        err(avg * -b, 'Forgot the 1 in the bracket.', 'The index is only what is taken off.'),
        err(avg * (1 - b), 'Added the index.', 'The index is negative, so the bracket is below 1.'),
        err(avg * (2 * (rate / 100) - 1), 'Took the rule for the next doubling.', 'It gives the average time of as many units again.'),
      ].map((e) => ({ ...e, value: Math.round(e.value * 10) / 10 })), 3),
    };
  }),
  check: (q) => Math.round(10 * grab(q, /average for all \d+ is (\d+)/) * (1 - Number(/b = −([\d.]+\d)/.exec((q.conventions ?? []).join(' '))?.[1]))) / 10,
});

// ---------------------------------------------------------------- price, bid, supplier

const brokenOff = figureTemplate({
  id: 'N13.loss-when-the-customer-stops',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const [all, done] = rng.pick([[4, 2], [8, 2], [8, 4], [8, 3], [6, 3], [10, 4], [12, 5]] as const);
    const cost = rng.step(150, 400, 25);
    const [Tall, Tdone] = [hoursFor(first, all, rate), hoursFor(first, done, rate)];
    const avg = clean(first * factor(all, rate));
    if (!isClean(Tall, Tdone, avg)) return null;
    const answer = (Tdone - done * avg) * cost;
    return {
      text: `${pickFirm(rng)} agreed to build ${all} ${p[1]}. The price for each covers its material and the average cost of the hours for all ${all}. The first one took ${hrs(first)}, a learning curve of ${rate}% holds, and an hour costs ${rupees(cost)}. After ${done} have been delivered and paid for, the customer **gives up the rest** of the order. Which part of the cost of the hours has the price not covered?`,
      tables: [factors([done, all], rate)],
      conventions: [MODEL, TABLE, 'The contract says nothing about an early end.'],
      hints: [`What did the ${done} really take, and what was paid for?`],
      working: [
        { title: 'Paid for', text: `${done} × ${count(first)} × ${f3(factor(all, rate))} = ${hrs(done * avg)}` },
        { title: 'Really worked', text: `${count(first)} × ${f3(factor(done, rate))} × ${done} = ${hrs(Tdone)}` },
        { title: 'Not covered', text: `${hrs(Tdone - done * avg)} × ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The quick later ones would have brought it back. A contract at an average price therefore needs a clause: if the customer stops early, the hours really worked are paid for.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err((first - avg) * done * cost, 'Took the gap of the first one for each.', 'The second one was quicker already.'),
        err((first - avg) * cost, 'Looked at the first one only.', `${done} have been delivered.`),
        err((Tall - Tdone) * cost, 'Took the hours that will no longer be worked.', 'They cost nothing now.'),
        err(Tdone * cost, 'Took all hours worked.', 'A part of them has been paid for.'),
        err(done * avg * cost, 'Gave what has been paid for.', 'The question asks for what is missing.'),
      ]), 2),
    };
  }),
  check: (q) => {
    const [all, done, first] = [grab(q, /to build (\d+)/), grab(q, /After (\d+) have been delivered/), grab(q, /took ([\d,]+) hours, a/)];
    return done * first * (fOf(q, done) - fOf(q, all)) * (amounts(q)[0] ?? NaN);
  },
});

const supplier = figureTemplate({
  id: 'N13.most-to-pay-a-supplier',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const made = rng.int(2, 6);
    const more = rng.pick([2, 3, 4, 5, 6, 8]);
    const cost = rng.step(150, 400, 25);
    const material = rng.step(100_000, 600_000, 10_000);
    const saved = rng.step(40_000, 240_000, 10_000);
    const T = (n: number) => hoursFor(first, n, rate);
    if (!isClean(T(made), T(made + more))) return null;
    const hours = T(made + more) - T(made);
    const answer = material + (hours * cost + saved) / more;
    if (!whole(answer)) return null;
    return {
      text: `${pickFirm(rng)} has built ${made} ${p[1]} and needs ${more} more. A supplier offers to deliver them. If the firm builds them itself, each needs material for ${rupees(material)}, and an hour costs ${rupees(cost)}. The hall would then have to be rented for a further ${rupees(saved)} in all. The first ${p[0]} took ${hrs(first)}, and a learning curve of ${rate}% holds. What is the **highest price for one** ${p[0]} at which buying is not dearer than building?`,
      tables: [factors([made, more, made + more].filter((v, i, all) => all.indexOf(v) === i).sort((m, n) => m - n), rate)],
      conventions: [MODEL, TABLE, 'The team is the same and has had no break. Its hours are paid only if it builds.'],
      hints: [`Which hours fall on the ${more} that are needed now?`, 'What is saved in all if they are bought?'],
      working: [
        { title: `Hours for ${more} more`, text: `${count(T(made + more))} − ${count(T(made))} = ${hrs(hours)}` },
        { title: 'Cost of the hours', text: `× ${rupees(cost)} = ${rupees(hours * cost)}` },
        { title: 'Material and hall', text: `${more} × ${rupees(material)} + ${rupees(saved)} = ${rupees(more * material + saved)}` },
        { title: 'For one', text: `${rupees(hours * cost + more * material + saved)} ÷ ${more} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The hours of the first ${made} are gone in any case. Only what is still to come counts, and learning has made it cheaper.`,
      answer,
      errors: keyed(rng, near([
        err(material + first * factor(made + more, rate) * cost + saved / more, `Took the average of all ${made + more}.`, `It holds the hours of the first ${made}, which are gone.`),
        err(material + (T(more) * cost + saved) / more, 'Let the team begin at the first unit.', `It has built ${made} already.`),
        err(material + (hours * cost) / more, 'Forgot the hall.', 'Its rent falls away if the firm buys.'),
        err(material + first * factor(made, rate) * cost + saved / more, `Took the average of the first ${made}.`, 'The team is quicker now.'),
        err(material + (hours * cost) / more + saved, 'Charged the whole rent to one.', `It is shared by the ${more}.`),
      ]), 3),
    };
  }),
  check: (q) => {
    const [material = NaN, cost = NaN, rent = NaN] = amounts(q);
    const [made, more] = [grab(q, /has built (\d+) /), grab(q, /needs (\d+) more/)];
    const total = (n: number) => n * fOf(q, n) * grab(q, /took ([\d,]+) hours, and/);
    return (rent + more * material + cost * (total(made + more) - total(made))) / more;
  },
});

// ---------------------------------------------------------------- breaks and new people

const afterStop = figureTemplate({
  id: 'N13.hours-after-a-long-break',
  conceptId: 'c6',
  difficulty: 'medium',
  format: HOURS,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const made = rng.pick([6, 8, 9, 10, 12]);
    const keeps = rng.pick([2, 3, 4, 5]);
    const more = rng.pick([3, 4, 5, 6]);
    const T = (n: number) => hoursFor(first, n, rate);
    if (keeps >= made - 1 || !isClean(T(keeps), T(keeps + more), T(made), T(made + more), T(more))) return null;
    const answer = T(keeps + more) - T(keeps);
    const xs = [keeps, more, keeps + more, made, made + more].filter((v, i, all) => all.indexOf(v) === i).sort((m, n) => m - n);
    return {
      text: `${pickFirm(rng)} built ${made} ${p[1]} two years ago. The first one took ${hrs(first)}, on a learning curve of ${rate}%. Now ${more} more are ordered. The team is the same, but it has forgotten a good deal. Tests show that it works **as if it had built only ${keeps} so far**. How many hours do the ${more} need?`,
      tables: [factors(xs, rate)],
      conventions: [MODEL, TABLE, 'After the break the team learns on the same curve.'],
      hints: ['From which number to which number does the team go now?'],
      working: [
        { title: `First ${keeps + more}`, text: `${count(first)} × ${f3(factor(keeps + more, rate))} × ${keeps + more} = ${hrs(T(keeps + more))}` },
        { title: `First ${keeps}`, text: `${count(first)} × ${f3(factor(keeps, rate))} × ${keeps} = ${hrs(T(keeps))}` },
        { title: 'After the break', text: `${count(T(keeps + more))} − ${count(T(keeps))} = ${hrs(answer)}` },
      ],
      explanation: `${hrs(answer)}. Without the break the ${more} would have needed ${hrs(T(made + more) - T(made))}. The break costs the difference, ${hrs(answer - T(made + more) + T(made))}.`,
      answer,
      errors: keyed(rng, near([
        err(T(made + more) - T(made), 'Went on as if there had been no break.', `The team has fallen back to number ${keeps}.`),
        err((answer * rate) / 100, 'Lowered the right hours once more by the learning rate.', 'The totals of the curve hold all the learning already.'),
        err(T(more), 'Let the team begin from nothing.', `It still knows what it had learned with ${keeps}.`),
        err(first * factor(keeps, rate) * more, `Took the average of the first ${keeps}.`, 'The team goes on learning from there.'),
        err(first * factor(keeps + more, rate) * more, `Took the average of the first ${keeps + more}.`, 'It holds the slow first ones.'),
        err(T(keeps + more), `Gave the hours of ${keeps + more}.`, `Only ${more} are built now.`),
      ]), 2),
    };
  }),
  check: (q) => {
    const [first, keeps, more] = [grab(q, /took ([\d,]+) hours, on/), grab(q, /built only (\d+) so far/), grab(q, /Now (\d+) more/)];
    return first * ((keeps + more) * fOf(q, keeps + more) - keeps * fOf(q, keeps));
  },
});

const newTeam = figureTemplate({
  id: 'N13.a-second-team-that-starts-new',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const made = rng.pick([2, 3, 4, 5, 6]);
    const [old, fresh] = [rng.int(3, 7), rng.int(2, 5)];
    const cost = rng.step(150, 400, 25);
    const T = (n: number) => hoursFor(first, n, rate);
    if (!isClean(T(made), T(made + old), T(fresh), T(made + old + fresh))) return null;
    const alone = T(made + old + fresh) - T(made);
    const split = T(made + old) - T(made) + T(fresh);
    const answer = (split - alone) * cost;
    const xs = [made, made + old, fresh, made + old + fresh].filter((v, i, all) => all.indexOf(v) === i).sort((m, n) => m - n);
    return {
      text: `A team of ${pickFirm(rng)} has built ${made} ${p[1]}. The first one took ${hrs(first)}, on a learning curve of ${rate}%. Now ${old + fresh} more are ordered, and time is short. So the old team is to build ${old} of them, and a **new team** ${fresh}. The new team starts like the old one did and learns on its own. An hour costs ${rupees(cost)}. How much **more** do the hours cost than if the old team built all ${old + fresh}?`,
      tables: [factors(xs, rate)],
      conventions: [MODEL, TABLE],
      hints: ['Each team has its own place on the curve.', 'Work out the hours in both ways.'],
      working: [
        { title: 'Old team alone', text: `${count(T(made + old + fresh))} − ${count(T(made))} = ${hrs(alone)}` },
        { title: 'Two teams', text: `(${count(T(made + old))} − ${count(T(made))}) + ${count(T(fresh))} = ${hrs(split)}` },
        { title: 'More', text: `${hrs(split - alone)} × ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. This is the price of the earlier delivery. Learning sits in people. A new team can take over drawings and tools, but it has to gain the skill itself, unless it is trained by the old one.`,
      answer,
      errors: keyed(rng, near([
        err((T(fresh) - (T(made + fresh) - T(made))) * cost, 'Compared the new team with the old one on its next units.', `The old team would have built these ${fresh} after its ${old}, and even faster.`),
        err(T(fresh) * cost, 'Took all hours of the new team as extra.', 'The old team would have needed hours for them as well.'),
        err((T(old) + T(fresh) - alone) * cost, 'Let the old team begin again too.', `It has built ${made} already.`),
        err((T(made + old) - T(made) + T(fresh) - T(old + fresh)) * cost, 'Let the old team alone begin at the first one.', `It has built ${made} already.`),
        err((alone * cost * fresh) / (old + fresh), 'Shared the hours by the number built.', 'The hours follow the place on the curve.'),
      ].map((e) => ({ ...e, value: clean(e.value) }))), 3),
    };
  }),
  check: (q) => {
    const [first, made, old, fresh] = [grab(q, /took ([\d,]+) hours, on/), grab(q, /has built (\d+) /), grab(q, /to build (\d+) of them/), grab(q, /\*\*new team\*\* (\d+)/)];
    const total = (n: number) => n * fOf(q, n);
    return first * (amounts(q)[0] ?? NaN) * (total(made + old) + total(fresh) - total(made + old + fresh));
  },
});

// ---------------------------------------------------------------- standards

const beyondLearning = signedTemplate({
  id: 'N13.variance-that-learning-does-not-explain',
  conceptId: 'c7',
  difficulty: 'complex',
  flip: { mistake: 'Read the direction the wrong way round.', why: 'More hours than the curve allows are adverse, fewer are favourable.' },
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const [made, more] = [rng.pick([1, 2, 3, 4]), rng.pick([2, 3, 4, 5, 6])];
    const cost = rng.step(150, 400, 25);
    const T = (n: number) => hoursFor(first, n, rate);
    if (!isClean(T(made), T(made + more))) return null;
    const curve = T(made + more) - T(made);
    const real = Math.round((curve * (1 + rng.pick([-0.12, -0.09, -0.06, 0.05, 0.08, 0.12]))) / 10) * 10;
    const std = first * more;
    if (Math.abs(real - curve) < 20 || real >= std) return null;
    return {
      text: `${pickFirm(rng)} has set the standard time for a ${p[0]} at ${hrs(first)}, the time of the first one. In April the first ${made === 1 ? 'one was' : `${made} were`} built, and in May ${more} more, in ${hrs(real)}. An hour costs ${rupees(cost)}. The report for May shows a large favourable efficiency variance. The works expects a learning curve of ${rate}%. Which efficiency variance is left for May if the hours are measured **against the curve**?`,
      tables: [factors([made, more, made + more].filter((v, i, all) => v > 1 && all.indexOf(v) === i).sort((m, n) => m - n), rate)],
      conventions: [MODEL, TABLE],
      hints: [`Which hours does the curve allow for the ${more} of May?`],
      working: [
        { title: 'Allowed by the curve', text: `${count(T(made + more))} − ${count(T(made))} = ${hrs(curve)}` },
        { title: 'Worked', text: hrs(real) },
        { title: 'Variance', text: `${count(Math.abs(curve - real))} hours × ${rupees(cost)} = ${rupees(Math.abs(curve - real) * cost)} ${curve > real ? 'favourable' : 'adverse'}` },
      ],
      explanation: curve > real
        ? `The report shows ${rupees((std - real) * cost)} favourable, but ${rupees((std - curve) * cost)} of it was to be expected from learning. Only the rest is an achievement of May.`
        : `The report shows ${rupees((std - real) * cost)} favourable. But learning alone should have brought ${rupees((std - curve) * cost)}. Measured against the curve, May was slower than it should have been. The old standard hides this.`,
      answer: (curve - real) * cost,
      slips: [
        err((std - real) * cost, 'Kept the standard of the first one.', 'The team learns, so fewer hours were to be expected.', true),
        err((T(more) - real) * cost, 'Let the curve begin anew in May.', made === 1 ? 'One was built in April.' : `${made} were built in April.`),
        err((clean(first * factor(made + more, rate) * more) - real) * cost, `Used the average of all ${made + more}.`, 'It holds the slow ones of April.'),
        err(((curve - real) * cost * rate) / 100, 'Applied the learning rate to the variance as well.', 'The hours of the curve hold the learning already.'),
        err((std - curve) * cost, 'Gave the part that learning explains.', 'The question asks for what is left.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })),
    };
  }),
  check: (q) => {
    const [first, made, more, real] = [grab(q, /at ([\d,]+) hours, the/), (/In April the first one/.test(q.prompt.text) ? 1 : grab(q, /In April the first (\d+) /)), grab(q, /in May (\d+) more/), grab(q, /more, in ([\d,]+) hours/)];
    const total = (n: number) => n * first * (n === 1 ? 1 : fOf(q, n));
    return (total(made + more) - total(made) - real) * (amounts(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- where the learning ends, and when a unit pays

const passEnd = figureTemplate({
  id: 'N13.order-in-which-the-learning-ends',
  conceptId: 'c4',
  difficulty: 'complex',
  format: HOURS,
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const made = rng.int(2, 6);
    const end = made + rng.int(2, 6);
    const more = end - made + rng.int(2, 8);
    const T = (n: number) => hoursFor(first, n, rate);
    if (!isClean(T(made), T(end - 1), T(end))) return null;
    const last = T(end) - T(end - 1);
    const rest = made + more - end;
    const answer = T(end) - T(made) + rest * last;
    // Factors of three decimals may let a late unit take longer than the one before. Such orders are left out.
    if (T(made + more) - T(made) > answer - 10 || Array.from({ length: end - made - 1 }, (_, i) => T(made + i + 1) - T(made + i)).some((h) => h <= last)) return null;
    return {
      text: `${pickFirm(rng)} has built ${made} ${p[1]}. The first one took ${hrs(first)}, on a learning curve of ${rate}%. Now ${more} more are ordered. From earlier work the firm knows that nobody gets quicker after number **${end}**: each later one takes as long as number ${end} itself. How many hours does the order need?`,
      tables: [factors([made, end - 1, end, made + more].filter((v, i, all) => all.indexOf(v) === i).sort((m, n) => m - n), rate)],
      conventions: [MODEL, TABLE],
      hints: [`Split the order: up to number ${end}, and after it.`, `Number ${end} alone: total for ${end} less total for ${end - 1}.`],
      working: [
        { title: `Numbers ${made + 1} to ${end}`, text: `${count(T(end))} − ${count(T(made))} = ${hrs(T(end) - T(made))}` },
        { title: `Number ${end} alone`, text: `${count(T(end))} − ${count(T(end - 1))} = ${hrs(last)}` },
        { title: `The other ${rest}`, text: `${rest} × ${count(last)} = ${hrs(rest * last)}` },
        { title: 'Order', text: `${count(T(end) - T(made))} + ${count(rest * last)} = ${hrs(answer)}` },
      ],
      explanation: `${hrs(answer)}. ${end - made} of the ${more} are still on the curve, and ${rest} are beyond its end. Who lets the curve run on to number ${made + more} plans too few hours.`,
      answer,
      errors: keyed(rng, near([
        err(hoursFor(first, made + more, rate) - T(made), 'Let the learning go on to the end of the order.', `It ends with number ${end}.`),
        err(more * last, `Gave the time of number ${end} to the whole order.`, made + 1 === end - 1 ? `Number ${made + 1} still takes longer.` : `Numbers ${made + 1} to ${end - 1} still take longer.`),
        err(T(end) - T(made) + rest * first * factor(end, rate), `Gave the later ones the average of the first ${end}.`, `This average holds the slow first ones. Number ${end} alone took less.`),
        err(T(end) + rest * last, 'Counted the hours of the units made before.', `The first ${made} are no part of this order.`),
        err(T(end) - T(made), `Stopped at number ${end}.`, `${rest} more are to be built.`),
      ]), 3),
    };
  }),
  check: (q) => {
    const [first, made, more, end] = [grab(q, /took ([\d,]+) hours, on/), grab(q, /has built (\d+) /), grab(q, /Now (\d+) more/), grab(q, /after number \*\*(\d+)\*\*/)];
    const total = (n: number) => first * n * fOf(q, n);
    return total(end) - total(made) + (made + more - end) * (total(end) - total(end - 1));
  },
});

const firstPaying = computedTextTemplate({
  id: 'N13.first-unit-that-costs-less-than-its-price',
  conceptId: 'c4',
  difficulty: 'medium',
  build: retry((rng) => {
    const { p, rate, first } = setUp(rng);
    const cost = rng.step(150, 400, 25);
    const T = (n: number) => hoursFor(first, n, rate);
    const time = (n: number) => clean(T(n) - T(n - 1));
    const upTo = [1, 2, 3, 4, 5, 6, 7, 8];
    // A price between the time of one unit and that of the next, and above the average of all eight.
    const goal = rng.pick([2, 2, 3, 4]);
    const [from, to] = [Math.ceil((Math.max(time(goal), T(8) / 8) + 5) / 25), Math.floor((time(goal - 1) - 5) / 25)];
    if (from > to) return null;
    const allowed = 25 * rng.int(from, to);
    const unit = upTo.find((n) => time(n) < allowed);
    const mean = upTo.find((n) => T(n) / n < allowed);
    if (unit === undefined || mean === undefined || unit < 2 || mean === unit || !isClean(...upTo.map(T))) return null;
    if (upTo.some((n) => Math.abs(time(n) - allowed) < 5 || Math.abs(T(n) / n - allowed) < 5)) return null;
    const material = rng.step(100_000, 600_000, 10_000);
    const others = rng.shuffle(upTo.filter((n) => n > 1 && n !== unit && n !== mean && Math.abs(n - unit) <= 3)).slice(0, 2);
    if (others.length < 2) return null;
    return {
      text: `${pickFirm(rng)} sells each ${p[0]} at the same price: ${rupees(material + allowed * cost)}. One needs material for ${rupees(material)}, and an hour costs ${rupees(cost)}. The first one takes ${hrs(first)}, and a learning curve of ${rate}% holds. Which is the first ${p[0]} that **by itself** costs less than its price?`,
      tables: [factors(upTo, rate)],
      conventions: [MODEL, TABLE],
      hints: ['How many hours does the price pay for?', 'The time of one unit is the total up to it, less the total before it.'],
      working: [
        { title: 'Hours in the price', text: `${rupees(allowed * cost)} ÷ ${rupees(cost)} = ${hrs(allowed)}` },
        { title: `Number ${unit - 1}`, text: `${unit === 2 ? '' : `${count(T(unit - 1))} − ${count(T(unit - 2))} = `}${hrs(time(unit - 1))}: too many` },
        { title: `Number ${unit}`, text: `${count(T(unit))} − ${count(T(unit - 1))} = ${hrs(time(unit))}: fewer than ${count(allowed)}` },
      ],
      explanation: `Number ${unit}. The average of all falls below ${count(allowed)} hours only with number ${mean}. From there on the losses of the first ones have been earned back.`,
      correct: `Number ${unit}`,
      errors: [
        err(`Number ${mean}`, 'Took the average for the single one.', `The average of the first ${mean} falls below ${count(allowed)} hours there. Number ${unit} alone does so earlier.`, true),
        ...others.map((n) => (n < unit
          ? err(`Number ${n}`, 'Went one step too fast.', `It still takes ${hrs(time(n))}, and the price pays for ${count(allowed)}.`)
          : err(`Number ${n}`, 'Passed over an earlier one.', `Number ${unit} takes only ${hrs(time(unit))}, and the price pays for ${count(allowed)}.`))),
      ],
    };
  }),
  check: (q) => {
    const [price = NaN, material = NaN, cost = NaN] = amounts(q);
    const total = (n: number) => (n === 0 ? 0 : grab(q, /takes ([\d,]+) hours, and/) * n * fOf(q, n));
    let n = 1;
    while (material + (total(n) - total(n - 1)) * cost >= price) n += 1;
    return `Number ${n}`;
  },
});

const STORY = {
  all: (r: number) => `The ${r}% curve holds for all 8`,
  ends: (r: number) => `The ${r}% curve ends with number 2; each later one takes the same time as this one`,
  anew: (r: number) => `The ${r}% curve holds for 4; then the work begins again like number 1`,
  slow: (r: number) => `The ${r}% curve holds for 4; then the learning is slower`,
} as const;
type Course = keyof typeof STORY;
/** Hours for the first 1, 2, 4 and 8 units under each story. */
const course = (kind: Course, a: number, r: number, slow: number): number[] => {
  const x = r / 100;
  const two = 2 * a * x;
  const four = 4 * a * x * x;
  if (kind === 'ends') return [a, two, two + 2 * (two - a), two + 6 * (two - a)].map(clean);
  return [a, two, four, kind === 'all' ? 8 * a * x ** 3 : kind === 'anew' ? 2 * four : 8 * a * x * x * (slow / 100)].map(clean);
};
const FAULT: Record<Course, string> = {
  all: 'Did not test every doubling.',
  ends: 'Ended the learning too soon.',
  anew: 'Let the team lose all that it had learned.',
  slow: 'Let the learning become slower.',
};
const records = computedTextTemplate({
  id: 'N13.what-the-records-tell',
  conceptId: 'c2',
  difficulty: 'complex',
  build: retry((rng) => {
    const { p } = setUp(rng);
    const rate = rng.pick([70, 75, 80, 85]);
    // Not much above the old rate: at 90% after an 80% curve the later ones would take longer than numbers 3 and 4, and that is no learning.
    const slow = rate === 85 ? 87.5 : rate + 5;
    const first = rng.step(400, 4000, 200);
    const kinds: Course[] = ['all', 'ends', 'anew', 'slow'];
    const kind = rng.pick(kinds);
    const seen = course(kind, first, rate, slow);
    if (!kinds.every((k) => isClean(...course(k, first, rate, slow)))) return null;
    const ratio = (i: number) => clean((50 * (seen[i] ?? NaN)) / (seen[i - 1] ?? NaN));
    const wrong = rng.shuffle(kinds.filter((k) => k !== kind));
    const key = kind === 'all' ? 'slow' : 'all';
    return {
      text: `${pickFirm(rng)} has kept these records of its ${p[1]}. All hours are added up from the first one on. What do they tell?`,
      tables: [table(['Units made', 'Hours in all'], [1, 2, 4, 8].map((n, i) => [String(n), count(seen[i] ?? NaN)]))],
      conventions: [MODEL, 'Rates are rounded to one decimal.'],
      hints: ['Work out the average at 1, 2, 4 and 8. By what does it fall each time?', 'If it no longer falls to the same rate, look at the hours of the new units alone.'],
      working: [
        { title: 'Averages', text: [1, 2, 4, 8].map((n, i) => short((seen[i] ?? NaN) / n)).join(', ') },
        { title: 'Falls to', text: [1, 2, 3].map((i) => `${dec(ratio(i), 1)}%`).join(', ') },
        { title: 'New units alone', text: `number 2: ${count((seen[1] ?? NaN) - first)}; 3 and 4: ${count((seen[2] ?? NaN) - (seen[1] ?? NaN))}; 5 to 8: ${count((seen[3] ?? NaN) - (seen[2] ?? NaN))}` },
      ],
      explanation: {
        all: `The average falls to ${rate}% at each of the three doublings. So the curve may be used for the next units too, as long as team and work stay the same.`,
        ends: `Number 2 took ${count((seen[1] ?? NaN) - first)} hours, and so did each one after it. The average goes on falling, but only because the slow first one weighs less and less. A falling average is no proof of learning.`,
        anew: 'Units 5 to 8 took as long as units 1 to 4. The average no longer falls. New people, a long break or a new design could be the reason.',
        slow: `The average fell to ${rate}% twice, and then only to ${slow}%. Numbers 5 to 8 took ${short(((seen[3] ?? NaN) - (seen[2] ?? NaN)) / 4)} hours each, against ${short(((seen[2] ?? NaN) - (seen[1] ?? NaN)) / 2)} for numbers 3 and 4. So people still learn, but they gain less than before. A plan at ${rate}% would promise too much from here on.`,
      }[kind],
      correct: STORY[kind](rate),
      errors: wrong.map((k) => {
        const other = course(k, first, rate, slow);
        const i = other[2] === seen[2] ? 3 : 2;
        const why = k === 'slow' && kind !== 'ends'
          ? kind === 'all' ? `From 4 to 8 the average fell to ${rate}% once more.` : 'From 4 to 8 the average did not fall at all.'
          : `Then the first ${2 ** i} would have taken ${k === 'slow' ? count(other[2] ?? NaN) : count(other[i] ?? NaN)} hours.`;
        return err(STORY[k](rate), FAULT[k], why, k === key ? true : undefined);
      }),
    };
  }),
  check: (q) => {
    const [a, b, c, d] = [1, 2, 4, 8].map((n) => val(q, String(n))) as [number, number, number, number];
    const rate = Math.round((50 * b) / a);
    if (Math.abs(c - b - 2 * (b - a)) < 0.01) return STORY.ends(rate);
    if (Math.abs(d - 2 * c) < 0.01) return STORY.anew(rate);
    return Math.abs(d / c - c / b) < 1e-4 ? STORY.all(rate) : STORY.slow(rate);
  },
});

const all: Template[] = [
  extraShare, lots, shortfall, twoSteps, fromLogs, records, unequal, nextUnit, firstPaying, passEnd, brokenOff, supplier, afterStop, newTeam, beyondLearning,
];
export const figureTemplates: Template[] = all.map(twoMarks);
