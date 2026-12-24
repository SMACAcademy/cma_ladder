/**
 * C48 figure templates: average and total time (c2), the time of later units (c3), the index (c4), costs and
 * prices (c5), the rate and plans (c6), and learning that starts afresh or stops (c7). Every question names the
 * cumulative average time model. Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { averageTime, extraTime, learningFactor, totalTime } from '@/engine/costing/learning';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, rupees, val, type OptionFormat, PERCENT, money } from './costing.shared';
import { twoMarks } from './C22.shared';

const HOURS: OptionFormat = { dp: 0, text: (n) => `${count(n)} hours`, roundingNote: 'Hours are rounded to the nearest whole number.' };
const UNITS: OptionFormat = { dp: 0, text: (n) => `${count(n)} units`, roundingNote: 'Units are rounded to the nearest whole number.' };

const clean = (x: number) => Math.round(x * 1e6) / 1e6;
const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const hrs = (x: number) => `${count(clean(x))} hours`;
const MODEL = 'The cumulative average time model applies: whenever the total number made doubles, the average time per unit of all units made so far falls to the stated percentage.';
const PRODUCTS = [
  ['survey boat', 'survey boats'], ['flight simulator', 'flight simulators'], ['solar cold room', 'solar cold rooms'], ['dental chair', 'dental chairs'],
  ['robot arm', 'robot arms'], ['ambulance body', 'ambulance bodies'], ['stage lift', 'stage lifts'], ['weather station', 'weather stations'],
] as const;
const RATES = [70, 75, 80, 85, 90] as const;
/** First times at which three doublings stay whole at every rate. */
const FIRST = [400, 800, 1000, 1200, 1600, 2000, 2400, 3000, 3200, 4000] as const;
const drop = (rate: number, n: number) => `${rate}%`.concat(` × ${rate}%`.repeat(n - 1));
const steps = (x: number) => Math.log2(x);
const setup = (rng: Rng) => ({ p: rng.pick(PRODUCTS), rate: rng.pick(RATES), first: rng.pick(FIRST), firm: pickFirm(rng) });

// ---------------------------------------------------------------- c2

const averageAfter = figureTemplate({
  id: 'C48.average-time-after-doublings',
  conceptId: 'c2',
  difficulty: 'easy',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const x = rng.pick([4, 8]);
    const answer = clean(averageTime(first, x, rate));
    if (!whole(answer)) return null;
    return {
      text: `The first ${p[0]} made by ${firm} took ${hrs(first)}. A learning curve of ${rate}% applies. What will be the **average** time for each of the first ${x} ${p[1]}?`,
      conventions: [MODEL],
      hints: [`How often does the total double on the way from 1 to ${x}?`, `Multiply by ${rate}% at each doubling.`],
      working: [
        { title: 'Doublings', text: `1 → ${x === 4 ? '2 → 4' : '2 → 4 → 8'}: ${steps(x)} doublings` },
        { title: 'Average time', text: `${count(first)} × ${drop(rate, steps(x))} = ${hrs(answer)}` },
      ],
      explanation: `Each doubling brings the average down to ${rate}% of what it was. After ${steps(x)} doublings it is ${hrs(answer)}.`,
      answer,
      errors: [
        err((first * rate) / 100, 'Lowered the time once only.', `From 1 to ${x} the total doubles ${steps(x) === 2 ? 'twice' : 'three times'}.`, true),
        err(clean(first * (rate / 100) ** (x - 1)), 'Lowered the time for every unit.', 'The average falls at each doubling, not at each unit.'),
        err(first * (1 - ((100 - rate) / 100) * steps(x)), `Took ${100 - rate}% of the first time off at each doubling.`, 'Each fall is measured on the average just before it, not on the first time.'),
        err(clean(answer * 2 - averageTime(first, x / 2, rate)), 'Gave the average of the later half of the units.', `The question asks for the average of all ${x}.`),
        err(first / x, 'Divided the first time by the number of units.', 'The time falls by the learning rate, not in proportion to the units.'),
        err(first, 'Left learning out.', 'Only the first unit takes the full time.'),
        err(clean(answer * (1 + (100 - rate) / 100)), `Added ${100 - rate}% back at the end.`, 'The curve only lowers the time.'),
      ],
    };
  },
  check(q) {
    let a = grab(q, /took ([\d,]+) hours/);
    for (let n = grab(q, /first (\d+) [a-z ]+\?/); n > 1; n /= 2) a = (a * (percents(q)[0] ?? NaN)) / 100;
    return clean(a);
  },
});

const totalFor = figureTemplate({
  id: 'C48.total-time-for-an-order',
  conceptId: 'c2',
  difficulty: 'easy',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const x = rng.pick([2, 4, 8]);
    const avg = clean(averageTime(first, x, rate));
    const answer = clean(totalTime(first, x, rate));
    if (!whole(avg, answer)) return null;
    return {
      text: `${firm} has an order for ${x} ${p[1]}, a product it has never made before. The first one is expected to take ${hrs(first)}, and a learning curve of ${rate}% applies. How many hours will the whole order take?`,
      conventions: [MODEL],
      hints: ['Find the average time for the whole order first.', 'Total time = average time × number of units.'],
      working: [
        { title: 'Average time', text: `${count(first)} × ${drop(rate, steps(x))} = ${hrs(avg)}` },
        { title: 'Total time', text: `${x} × ${count(avg)} = ${hrs(answer)}` },
      ],
      explanation: `The average falls to ${hrs(avg)}, so the order takes ${hrs(answer)}, against ${hrs(first * x)} without learning.`,
      answer,
      errors: [
        err(first * x, 'Left learning out.', 'Only the first unit takes the full time.', true),
        err(first + clean((x - 1) * first * (rate / 100)), `Took ${rate}% of the first time for every later unit.`, 'The percentage applies to the average, once for each doubling.'),
        err(avg, 'Stopped at the average time.', `The order is for ${x}, so multiply by ${x}.`),
        ...(x > 2 ? [err((first * x * rate) / 100, 'Lowered the total once only.', `The total made doubles ${steps(x) === 2 ? 'twice' : 'three times'} on the way to ${x}.`)] : []),
        err(clean(first * x * (rate / 100) ** x), 'Lowered the time for every unit.', 'The fall comes with each doubling.'),
        err(clean(answer - first), 'Left out the first unit.', 'It belongs to the order too.'),
        err(clean(x * averageTime(first, x * 2, rate)), 'Counted one doubling too many.', `From 1 to ${x} the total doubles ${steps(x)} time${x === 2 ? '' : 's'}.`),
      ],
    };
  },
  check(q) {
    const x = grab(q, /order for (\d+)/);
    let total = grab(q, /take ([\d,]+) hours/);
    // Each doubling multiplies the total by twice the rate.
    for (let n = 1; n < x; n *= 2) total *= (2 * (percents(q)[0] ?? NaN)) / 100;
    return clean(total);
  },
});

// ---------------------------------------------------------------- c3

const repeatOrder = figureTemplate({
  id: 'C48.hours-of-a-repeat-order',
  conceptId: 'c3',
  difficulty: 'medium',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const [made, all] = rng.pick([[1, 4], [2, 4], [2, 8], [4, 8], [1, 8]] as const);
    const more = all - made;
    const [t1, t2] = [clean(totalTime(first, made, rate)), clean(totalTime(first, all, rate))];
    const [a1, a2] = [clean(averageTime(first, made, rate)), clean(averageTime(first, all, rate))];
    const answer = t2 - t1;
    if (!whole(t1, t2, a1, a2)) return null;
    return {
      text: `${firm} has made ${made === 1 ? `one ${p[0]}` : `${made} ${p[1]}`}. The very first took ${hrs(first)}, and a learning curve of ${rate}% holds. The customer now orders ${more} more. How many hours will these ${more} take?`,
      conventions: [MODEL],
      hints: [`How many will have been made in all? Find the total time for that number.`, `Then take off the time already spent on the first ${made === 1 ? 'one' : made}.`],
      working: [
        { title: `First ${all} together`, text: `Average ${hrs(a2)}; total ${all} × ${count(a2)} = ${hrs(t2)}` },
        { title: made === 1 ? 'Already spent' : `First ${made}, already made`, text: made === 1 ? hrs(t1) : `Average ${hrs(a1)}; total ${made} × ${count(a1)} = ${hrs(t1)}` },
        { title: 'Repeat order', text: `${count(t2)} − ${count(t1)} = ${hrs(answer)}` },
      ],
      explanation: `The workers go on learning from where they stopped. The ${more} need ${hrs(answer)}, or ${count(Math.round(answer / more))} hours each on average.`,
      answer,
      errors: [
        err(more * a2, 'Multiplied the new units by the average of all units.', `The average of ${hrs(a2)} includes the slow first units. The later ones take less.`, true),
        err(t2, 'Gave the time for all units.', `The first ${made === 1 ? 'one is' : `${made} are`} already made.`),
        err(more * a1, 'Used the average of the units already made.', 'Learning goes on during the new order.'),
        err(clean(more * (averageTime(first, all, rate) * (rate / 100))), 'Multiplied the new units by an average that lies one doubling too far on.', `The total made reaches ${all}, not ${all * 2}, and no average gives the time of the new units alone.`),
        err(clean(answer * (rate / 100)), 'Lowered the difference of the totals once more.', 'The totals already allow for all the learning.'),
        ...(more === 4 || more === 2 ? [err(clean(totalTime(first, more, rate)), 'Started the curve again from the first unit.', 'The workers have not forgotten what they learnt on the units already made.')] : []),
      ],
    };
  },
  check(q) {
    const made = /has made one/.test(q.prompt.text) ? 1 : grab(q, /has made (\d+)/);
    const all = made + grab(q, /orders (\d+) more/);
    const r = (2 * (percents(q)[0] ?? NaN)) / 100;
    const f = grab(q, /took ([\d,]+) hours/);
    return clean(f * r ** Math.log2(all) - f * r ** Math.log2(made));
  },
});

const steady = figureTemplate({
  id: 'C48.hours-once-learning-has-stopped',
  conceptId: 'c3',
  difficulty: 'complex',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const last = rng.pick([4, 8]);
    const f = Math.round(learningFactor(last - 1, rate) * 10_000) / 10_000;
    const all = clean(totalTime(first, last, rate));
    const prev = Math.round((last - 1) * f * first);
    const per = all - prev;
    const more = rng.pick([5, 10, 12, 20]);
    const answer = more * per;
    const exact = (last - 1) * f * first;
    if (!whole(all) || Math.abs(exact - prev) > 0.4) return null;
    return {
      text: `${firm} makes ${p[1]}. The first took ${hrs(first)}, and a learning curve of ${rate}% holds up to unit ${last}. Every later unit takes as long as unit ${last} itself. How many hours will the ${more} units **after** unit ${last} take?`,
      conventions: [MODEL, `The average time for the first ${last - 1} units is the first time × ${toDecimals(f, 4)}.`, `Round the total time for the first ${last - 1} units to the nearest whole hour.`],
      hints: [`Time of unit ${last} = total for ${last} units − total for ${last - 1} units.`, 'Then no more learning: multiply.'],
      working: [
        { title: `First ${last} units`, text: `${last} × ${count(first)} × ${drop(rate, steps(last))} = ${hrs(all)}` },
        { title: `First ${last - 1} units`, text: `${last - 1} × ${count(first)} × ${toDecimals(f, 4)} = ${hrs(prev)}` },
        { title: `Unit ${last}`, text: `${count(all)} − ${count(prev)} = ${hrs(per)}` },
        { title: `Next ${more} units`, text: `${more} × ${count(per)} = ${hrs(answer)}` },
      ],
      explanation: `Unit ${last} alone takes ${hrs(per)}, far less than the average of ${count(Math.round(all / last))} for the first ${last}. This is the steady time from then on.`,
      answer,
      errors: [
        err((more * all) / last, `Used the average of the first ${last} units.`, `The average includes the slow first units. Unit ${last} alone took less.`, true),
        err(more * Math.round(f * first), `Used the average of the first ${last - 1} units.`, `The steady time is the time of unit ${last} by itself.`),
        err(clean((more * first * (rate / 100) ** (last - 1))), 'Lowered the first time at every unit.', 'The rate applies at each doubling, and to the average.'),
        err(clean(more * per * (rate / 100)), 'Let the learning go on for one more step.', `The question says that it stops at unit ${last}.`),
        err(clean((more * all * (rate / 100)) / last), `Applied ${rate}% once more to the average.`, `Learning ends at unit ${last}, and the steady time is that of unit ${last} alone.`),
        err((more - 1) * per, `Took unit ${last} as one of the new units.`, `The question asks for ${more} units after unit ${last}.`),
      ],
    };
  },
  check(q) {
    const f = grab(q, /took ([\d,]+) hours/);
    const r = (percents(q)[0] ?? NaN) / 100;
    const last = grab(q, /up to unit (\d+)/);
    const factor = Number(/first time × ([\d.]+)\.$/.exec(q.conventions[1] ?? '')?.[1]);
    return grab(q, /will the (\d+) units/) * (clean(f * last * r ** Math.log2(last)) - Math.round((last - 1) * f * factor));
  },
});

// ---------------------------------------------------------------- c4

const byIndex = figureTemplate({
  id: 'C48.total-time-from-the-index',
  conceptId: 'c4',
  difficulty: 'medium',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const x = rng.pick([3, 5, 6, 7, 10]);
    const f = Math.round(learningFactor(x, rate) * 1000) / 1000;
    const avg = clean(first * f);
    const answer = clean(avg * x);
    if (!whole(avg, answer)) return null;
    const b = Math.round((Math.log(rate / 100) / Math.log(2)) * 1000) / 1000;
    const idx = `−${toDecimals(Math.abs(b), 3)}`;
    return {
      text: `A learning curve of ${rate}% has the index ${idx}. ${firm} took ${hrs(first)} for its first ${p[0]}. What is the **total** time for the first ${x}?`,
      conventions: [MODEL, `Average time = first time × (number of units) to the power of the index. Take ${x} to the power ${idx} as ${toDecimals(f, 3)}.`],
      hints: [`${x} is not reached by doubling 1, so the formula is needed.`, 'The formula gives the average. What is asked?'],
      working: [
        { title: 'Average time', text: `${count(first)} × ${toDecimals(f, 3)} = ${hrs(avg)}` },
        { title: 'Total time', text: `${x} × ${count(avg)} = ${hrs(answer)}` },
      ],
      explanation: `The formula works for any number of units, not only for 2, 4 or 8. The first ${x} take ${hrs(answer)} in all.`,
      answer,
      errors: [
        err(avg, 'Stopped at the average.', `The question asks for the total of ${x} units.`, true),
        err((x * first * rate) / 100, 'Lowered the time once by the learning rate.', `${x} units are more than one doubling away from the first. The factor is ${toDecimals(f, 3)}.`),
        err(x * first, 'Left learning out.', 'Only the first unit takes the full time.'),
        err(answer + first, 'Added the first unit to the total.', `It is already one of the ${x}.`),
        err((x - 1) * avg, 'Left one unit out.', `The average holds for all ${x} units.`),
        err(first + (x - 1) * avg, 'Gave the first unit its own time and the average to the rest.', 'The average already contains the slow first unit.'),
      ],
    };
  },
  check(q) {
    return clean(grab(q, /took ([\d,]+) hours/) * grab(q, /for the first (\d+)\?/) * Number(/ as ([\d.]+)\.$/.exec(q.conventions[1] ?? '')?.[1]));
  },
});

const inBetween = figureTemplate({
  id: 'C48.hours-of-units-in-between',
  conceptId: 'c4',
  difficulty: 'complex',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const [x1, x2] = rng.pick([[3, 5], [3, 6], [5, 9], [6, 10], [10, 15], [10, 25], [20, 30], [30, 40]] as const);
    const more = x2 - x1;
    const [f1, f2] = [Math.round(learningFactor(x1, rate) * 1000) / 1000, Math.round(learningFactor(x2, rate) * 1000) / 1000];
    const [a1, a2] = [clean(first * f1), clean(first * f2)];
    const [t1, t2] = [clean(a1 * x1), clean(a2 * x2)];
    const answer = clean(t2 - t1);
    if (!whole(a1, a2, t1, t2, answer)) return null;
    const idx = `−${toDecimals(Math.abs(Math.log2(rate / 100)), 3)}`;
    return {
      text: `The first ${p[0]} made by ${firm} took ${hrs(first)}. A learning curve of ${rate}% holds; its index is ${idx}. How many hours will units ${x1 + 1} to ${x2} take **together**?`,
      conventions: [MODEL, `Average time = first time × (number of units) to the power of the index. Take ${x1} to this power as ${toDecimals(f1, 3)}, and ${x2} as ${toDecimals(f2, 3)}.`],
      hints: [`Find the total for the first ${x2} units.`, `Then take off the total for the first ${x1}.`],
      working: [
        { title: `First ${x2} units`, text: `${x2} × ${count(first)} × ${toDecimals(f2, 3)} = ${hrs(t2)}` },
        { title: `First ${x1} units`, text: `${x1} × ${count(first)} × ${toDecimals(f1, 3)} = ${hrs(t1)}` },
        { title: `Units ${x1 + 1} to ${x2}`, text: `${count(t2)} − ${count(t1)} = ${hrs(answer)}` },
      ],
      explanation: `The formula gives averages from the first unit on. For a stretch in the middle, take the difference of two totals: ${hrs(answer)}.`,
      answer,
      errors: [
        err(more * a2, `Multiplied ${more} units by the average of all ${x2}.`, `The average of ${hrs(a2)} contains the slow first units, which are not asked for.`, true),
        err(t2, `Gave the total for the first ${x2} units.`, `Units 1 to ${x1} have to come off.`),
        err(t1, `Gave the total for the first ${x1} units.`, `The question asks for the units that follow them.`),
        err(clean((answer * rate) / 100), 'Applied the learning rate to the difference of the totals.', 'Both totals already allow for learning.'),
        err(clean(more * (a1 - a2)), 'Multiplied the new units by the difference of the two averages.', 'Turn each average into a total first, then subtract.'),
        err(more * a1, `Multiplied ${more} units by the average of the first ${x1}.`, 'Learning goes on after these units.'),
      ],
    };
  },
  check(q) {
    const [, from, to] = /units (\d+) to (\d+) take/.exec(q.prompt.text) ?? [];
    const [, f1, f2] = /power as ([\d.]+), and \d+ as ([\d.]+)\.$/.exec(q.conventions[1] ?? '') ?? [];
    return clean(grab(q, /took ([\d,]+) hours/) * (Number(to) * Number(f2) - (Number(from) - 1) * Number(f1)));
  },
});

// ---------------------------------------------------------------- c5

const labourOfRepeat = figureTemplate({
  id: 'C48.labour-and-overhead-of-more-units',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const [wage, voh] = [rng.pick([120, 150, 180, 200, 250]), rng.pick([30, 40, 50, 60, 80])];
    const material = rng.step(40_000, 1_60_000, 10_000);
    const [made, all] = rng.pick([[1, 2], [1, 4], [2, 4]] as const);
    const more = all - made;
    const h = clean(extraTime(first, made, more, rate));
    const answer = more * material + h * (wage + voh);
    if (!whole(h, averageTime(first, all, rate))) return null;
    const flat = more * first;
    const avgHours = clean(more * averageTime(first, all, rate));
    const them = more === 1 ? 'it' : 'them';
    return {
      text: `${firm} has made ${made === 1 ? `one ${p[0]}` : `${made} ${p[1]}`}; the very first took ${hrs(first)}. A learning curve of ${rate}% holds. Each unit needs material of ${rupees(material)}. Wages are ${rupees(wage)} and variable overhead ${rupees(voh)} for each labour hour. What will ${more === 1 ? 'one more unit' : `${more} more units`} add to variable cost?`,
      conventions: [MODEL],
      hints: ['Which of these costs follow the hours, and which follow the number of units?', `Hours for ${more} more = total for ${all} − total for ${made}.`],
      working: [
        { title: 'Hours', text: `${count(clean(totalTime(first, all, rate)))} − ${count(clean(totalTime(first, made, rate)))} = ${hrs(h)}` },
        { title: 'Wages and variable overhead', text: `${count(h)} × ${rupees(wage + voh)} = ${rupees(h * (wage + voh))}` },
        { title: 'Material', text: `${more} × ${rupees(material)} = ${rupees(more * material)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `Learning saves hours, and with them wages and hourly overhead. The material for ${them} costs as much as before.`,
      answer,
      errors: [
        err(more * material + avgHours * (wage + voh), 'Used the average time of all units for the new ones.', 'The new units take less than the average, which includes the slow first one.', true),
        err(more * material + flat * (wage + voh), 'Left learning out.', `The workers now need ${hrs(h)}, not ${hrs(flat)}.`),
        err(more * material + h * wage + flat * voh, 'Let the wages fall but not the variable overhead.', 'This overhead is paid by the labour hour, so it falls with the hours.'),
        err((more * material * rate) / 100 + h * (wage + voh), 'Let the material cost fall with learning.', 'Every unit still needs its full material.'),
        err(h * (wage + voh), 'Left out the material.', 'Material is a part of variable cost.'),
        err(more * material + h * wage, 'Left out the variable overhead.', 'It is a part of variable cost and follows the hours.'),
      ],
    };
  },
  check(q) {
    const made = /has made one/.test(q.prompt.text) ? 1 : grab(q, /has made (\d+)/);
    const more = /will one more unit/.test(q.prompt.text) ? 1 : grab(q, /will (\d+) more/);
    const [m = NaN, w = NaN, v = NaN] = amounts(q);
    const r = (2 * (percents(q)[0] ?? NaN)) / 100;
    const t = (x: number) => grab(q, /took ([\d,]+) hours/) * r ** Math.log2(x);
    return Math.round(more * m + (w + v) * (t(made + more) - t(made)));
  },
});

const quote = figureTemplate({
  id: 'C48.price-to-quote-for-a-repeat-order',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const wage = rng.pick([200, 250, 300]);
    const material = rng.step(60_000, 2_40_000, 20_000);
    const fixed = rng.step(40_000, 2_00_000, 20_000);
    const profit = rng.pick([20, 25, 30]);
    const [made, all] = rng.pick([[1, 2], [1, 4], [2, 4], [4, 8]] as const);
    const more = all - made;
    const h = clean(extraTime(first, made, more, rate));
    const cost = more * material + h * wage + fixed;
    const answer = (cost * (100 + profit)) / 100;
    if (!whole(h, averageTime(first, all, rate), answer)) return null;
    const price = (c: number) => (c * (100 + profit)) / 100;
    const avgHours = clean(more * averageTime(first, all, rate));
    return {
      text: `${firm} has delivered ${made === 1 ? `one ${p[0]}` : `${made} ${p[1]}`}; the very first took ${hrs(first)}. The customer asks for a price for ${more === 1 ? 'one more' : `${more} more, as one order`}. A learning curve of ${rate}% holds. Profit is to be ${profit}% **of cost**. What price should be quoted for the ${more === 1 ? 'unit' : 'whole order'}?`,
      tables: [money([['Material for each unit', material], ['Wages and variable overhead for each labour hour', wage], ['Fixed cost caused by this order', fixed]])],
      conventions: [MODEL],
      hints: ['Start with the hours that the new units will take.', 'Then cost, then profit on cost.'],
      working: [
        { title: 'Hours', text: `${count(clean(totalTime(first, all, rate)))} − ${count(clean(totalTime(first, made, rate)))} = ${hrs(h)}` },
        { title: 'Cost', text: `${more} × ${rupees(material)} + ${count(h)} × ${rupees(wage)} + ${rupees(fixed)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} × ${100 + profit}% = ${rupees(answer)}` },
      ],
      explanation: `The new ${more === 1 ? 'unit gains' : 'units gain'} from what was learnt on the earlier ones. The cost is ${rupees(cost)}, and with ${profit}% on it the price is ${rupees(answer)}.`,
      answer,
      errors: [
        err(price(more * material + avgHours * wage + fixed), 'Used the average time of all units.', 'That average includes the slow first units, for which the customer has already paid.', true),
        err(price(more * (material + first * wage) + fixed), 'Quoted at the time of the first unit.', 'A rival who allows for learning would win the order.'),
        err((cost * 100) / (100 - profit), 'Took the profit as a percentage of the price.', `The question asks for ${profit}% of cost.`),
        err(price(cost - fixed), 'Left out the fixed cost of the order.', 'The order causes it, so the price has to cover it.'),
        err(cost, 'Quoted the bare cost.', `The profit of ${profit}% is missing.`),
        err(price(more * (material + fixed) + h * wage), 'Counted the fixed cost for each unit.', 'It arises once for the order.'),
        err(price((cost - more * material) + (more * material * rate) / 100), 'Let the material fall with learning.', 'Each unit needs its full material.'),
      ],
    };
  },
  check(q) {
    const made = /has delivered one/.test(q.prompt.text) ? 1 : grab(q, /has delivered (\d+)/);
    const more = /price for one more/.test(q.prompt.text) ? 1 : grab(q, /price for (\d+) more/);
    const r = (percents(q)[0] ?? NaN) / 100;
    const t = (x: number) => grab(q, /took ([\d,]+) hours/) * x * r ** Math.log2(x);
    const cost = more * val(q, 'Material for each unit') + (t(made + more) - t(made)) * val(q, 'Wages and variable overhead for each labour hour') + val(q, 'Fixed cost caused by this order');
    return Math.round(cost * (1 + (percents(q)[1] ?? NaN) / 100));
  },
});

// ---------------------------------------------------------------- c6

const rateFromAverages = figureTemplate({
  id: 'C48.rate-from-two-averages',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [p, firm] = [rng.pick(PRODUCTS), pickFirm(rng)];
    const rate = rng.pick([70, 72, 75, 78, 80, 82, 85, 88, 90]);
    const x = rng.pick([10, 15, 20, 25, 30]);
    const a1 = rng.step(100, 600, 50);
    const a2 = (a1 * rate) / 100;
    const [t1, t2] = [a1 * x, a2 * 2 * x];
    if (!whole(a2, t1, t2)) return null;
    return {
      text: `${firm} needed ${hrs(t1)} for its first ${x} ${p[1]}, and ${hrs(t2)} for the first ${2 * x} together. What learning rate do these figures show?`,
      conventions: [MODEL, 'Percentages are rounded to two decimal places.'],
      hints: ['Find the average time per unit at both points.', 'The number made has doubled once.'],
      working: [
        { title: 'Averages', text: `${count(t1)} ÷ ${x} = ${hrs(a1)}; ${count(t2)} ÷ ${2 * x} = ${hrs(a2)}` },
        { title: 'Learning rate', text: `${count(a2)} ÷ ${count(a1)} = ${rate}%` },
      ],
      explanation: `The number made doubled once, and the average fell to ${rate}% of what it was. That percentage is the learning rate.`,
      answer: rate,
      errors: [
        err(100 - rate, 'Gave the fall in the average.', 'The learning rate is the percentage to which the average falls, not the fall itself.', true),
        err((100 * (t2 - t1)) / t1, 'Compared the later units with the earlier ones.', 'In this model the rate compares the averages of **all** units made so far.'),
        err((100 * t1) / t2, 'Divided the smaller total by the larger one.', 'Compare averages per unit, not totals.'),
        err(rate / 2 + 50, 'Took half of the fall.', 'Going from the first number to twice that number is one whole doubling.'),
        err(Math.sqrt(rate * 100), 'Counted two doublings.', `From ${x} to ${2 * x} the total doubles once.`),
      ],
    };
  },
  check(q) {
    return (100 * grab(q, /and ([\d,]+) hours/)) / grab(q, /needed ([\d,]+) hours/) / 2;
  },
});

const rateFromSecond = figureTemplate({
  id: 'C48.rate-from-the-second-unit',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [p, firm] = [rng.pick(PRODUCTS), pickFirm(rng)];
    const rate = rng.pick([70, 75, 80, 85, 90]);
    const first = rng.pick(FIRST);
    const second = clean(extraTime(first, 1, 1, rate));
    if (!whole(second)) return null;
    const share = (100 * second) / first;
    return {
      text: `The first ${p[0]} built by ${firm} took ${hrs(first)}, and the second one, by itself, ${hrs(second)}. What learning rate does this show?`,
      conventions: [MODEL, 'Percentages are rounded to two decimal places.'],
      hints: ['The model speaks of the average of all units made so far.', 'What is the average of the two units?'],
      working: [
        { title: 'Average of two units', text: `(${count(first)} + ${count(second)}) ÷ 2 = ${hrs((first + second) / 2)}` },
        { title: 'Learning rate', text: `${count((first + second) / 2)} ÷ ${count(first)} = ${rate}%` },
      ],
      explanation: `The second unit took ${Math.round(share)}% of the first time, but the **average** fell only to ${rate}%. In this model the average gives the rate.`,
      answer: rate,
      errors: [
        err(share, 'Compared the second unit with the first.', 'The rate compares the average of both units with the first time.', true),
        err(100 - rate, 'Gave the fall in the average.', 'The rate is the percentage that is left.'),
        err(100 - share, 'Gave the time saved on the second unit.', 'The rate is found from the average of the two units.'),
        err((100 * first) / (first + second), 'Took the first unit as a share of the total.', 'Compare the average with the first time.'),
        err(Math.sqrt(rate * 100), 'Counted two doublings.', 'From one to two units the total doubles once.'),
        err((100 + rate) / 2, 'Took the average of the start and the rate.', `The average time itself has fallen to ${rate}% of the first time.`),
      ],
    };
  },
  check(q) {
    const [a, b] = [grab(q, /took ([\d,]+) hours/), grab(q, /itself, ([\d,]+) hours/)];
    return 50 + (50 * b) / a;
  },
});

const unitsForTarget = figureTemplate({
  id: 'C48.units-until-a-target-average',
  conceptId: 'c6',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const lot = rng.pick([2, 5, 10, 20]);
    const n = rng.pick([2, 3]);
    const start = lot;
    const target = clean(first * (rate / 100) ** n);
    const answer = start * 2 ** n;
    if (!whole(target)) return null;
    return {
      text: `${firm} has made ${lot} ${p[1]} at an average of ${hrs(first)} each. A learning curve of ${rate}% holds. How many units must be made **in all** before the average of all units is down to ${hrs(target)}?`,
      conventions: [MODEL],
      hints: [`How many times must ${count(first)} be multiplied by ${rate}% to reach ${count(target)}?`, 'Each time stands for one doubling.'],
      working: [
        { title: 'Doublings needed', text: `${count(first)} × ${drop(rate, n)} = ${count(target)}: ${n} doublings` },
        { title: 'Units in all', text: `${start}${' × 2'.repeat(n)} = ${answer}` },
      ],
      explanation: `${n} doublings are needed, so ${answer} units in all.`,
      answer,
      errors: [
        err(answer - start, 'Gave the units still to be made.', `The question asks for the number in all, with the ${start} already made.`, true),
        err(start * 2 * n, 'Added the same number of units for each step.', 'Each step needs a doubling, so the steps grow.'),
        err(start * 2 ** (n - 1), 'Counted one doubling too few.', `The average falls ${n} times.`),
        err(start * 2 ** (n + 1), 'Counted one doubling too many.', `The average falls only ${n} times.`),
        err(start * (n + 1), 'Took one more lot for each step.', 'The rate applies when the total doubles.'),
        err(answer + start, 'Added the first units to the total.', 'They are already in it.'),
        err(Math.round((start * first) / target) === answer ? answer * 1.5 : Math.round((start * first) / target), 'Raised the units as much as the average fell.', 'Units and average time do not move in proportion.'),
      ],
    };
  },
  check(q) {
    const made = grab(q, /has made (\d+)/);
    const n = Math.log(grab(q, /down to ([\d,]+) hours/) / grab(q, /average of ([\d,]+) hours/)) / Math.log((percents(q)[0] ?? NaN) / 100);
    return made * 2 ** Math.round(n);
  },
});

const fromHistory = figureTemplate({
  id: 'C48.next-order-from-past-hours',
  conceptId: 'c6',
  difficulty: 'complex',
  format: HOURS,
  build(rng) {
    const [p, firm] = [rng.pick(PRODUCTS), pickFirm(rng)];
    const rate = rng.pick([70, 75, 80, 85, 90]);
    const x = rng.pick([5, 10, 20]);
    const a1 = rng.pick([80, 100, 120, 160, 200, 240, 400]);
    const [a2, a4] = [(a1 * rate) / 100, (a1 * rate * rate) / 10_000];
    const [t1, t2, t4] = [a1 * x, a2 * 2 * x, a4 * 4 * x];
    if (!whole(a2, t2, t4)) return null;
    const answer = t4 - t2;
    const later = t2 - t1;
    return {
      text: `${firm} made ${x} ${p[1]} in April 2026 in ${hrs(t1)}, and ${x} more in May 2026 in ${hrs(later)}. It had never made them before. In June 2026 it is to make another ${2 * x}. If the same learning curve goes on, how many hours will June need?`,
      conventions: [MODEL],
      hints: ['Find the learning rate from the averages of April, and of April and May together.', `At the end of June the total will be ${4 * x}: one more doubling.`],
      working: [
        { title: 'Averages so far', text: `${count(t1)} ÷ ${x} = ${count(a1)}; (${count(t1)} + ${count(later)}) ÷ ${2 * x} = ${count(a2)}` },
        { title: 'Learning rate', text: `${count(a2)} ÷ ${count(a1)} = ${rate}%` },
        { title: `Total for ${4 * x}`, text: `${4 * x} × ${count(a2)} × ${rate}% = ${hrs(t4)}` },
        { title: 'June', text: `${count(t4)} − ${count(t2)} = ${hrs(answer)}` },
      ],
      explanation: `The figures show a learning rate of ${rate}%. June needs ${hrs(answer)}, less than twice the ${count(later)} hours of May.`,
      answer,
      errors: [
        err(2 * later, 'Took the speed of May for June.', 'The workers go on learning in June.', true),
        err(2 * x * a4, 'Used the average of all units for those of June.', 'The average includes the slower units of April and May.'),
        err(clean(2 * later * (later / t1)), 'Took the fall from April to May as the learning rate.', 'The rate compares the averages of all units made so far, not month with month.'),
        err(t2, 'Took June as equal to April and May together.', 'The number is the same, but the workers are faster by now.'),
        err(t4, 'Gave the hours of all three months.', 'April and May are already over.'),
        err(clean((answer * rate) / 100), 'Applied the rate once more at the end.', 'The total already allows for the doubling.'),
      ],
    };
  },
  check(q) {
    const [a, b] = [grab(q, /April 2026 in ([\d,]+) hours/), grab(q, /May 2026 in ([\d,]+) hours/)];
    // Every doubling multiplies the total by the same number.
    return clean(((a + b) * (a + b)) / a - (a + b));
  },
});

// ---------------------------------------------------------------- c7

const twoTeams = figureTemplate({
  id: 'C48.one-team-or-two',
  conceptId: 'c7',
  difficulty: 'complex',
  format: HOURS,
  build(rng) {
    const { p, rate, first, firm } = setup(rng);
    const [all, teams] = rng.pick([[8, 2], [8, 4], [4, 2]] as const);
    const each = all / teams;
    const one = clean(totalTime(first, all, rate));
    const per = clean(totalTime(first, each, rate));
    const answer = teams * per - one;
    if (!whole(one, per, averageTime(first, all, rate))) return null;
    const word = teams === 2 ? 'two' : 'four';
    return {
      text: `${firm} has an order for ${all} ${p[1]}. A new team needs ${hrs(first)} for its first one and learns on a curve of ${rate}%. To finish sooner, the works manager wants to divide the order equally ${teams === 2 ? 'between' : 'among'} ${word} new teams instead of giving it to one. How many **more** labour hours will the order then need?`,
      conventions: [MODEL, 'Each team learns only from the units that it makes itself.'],
      hints: ['How far down the curve does each team get?', `Compare ${word} short curves with one long one.`],
      working: [
        { title: 'One team', text: `${all} × ${count(clean(averageTime(first, all, rate)))} = ${hrs(one)}` },
        { title: `Each of ${word} teams`, text: `${each} × ${count(clean(averageTime(first, each, rate)))} = ${hrs(per)}` },
        { title: 'Extra hours', text: `${teams} × ${count(per)} − ${count(one)} = ${hrs(answer)}` },
      ],
      explanation: `Every team has to go through the slow first units by itself. The order is ready sooner, but it costs ${hrs(answer)} more.`,
      answer,
      errors: [
        err(teams * per, `Gave the hours of the ${word} teams together.`, 'The question asks how many more this is than with one team.', true),
        err(per, 'Gave the hours of one of the teams.', 'Compare the new teams together with the single team.'),
        err(one - per, 'Compared one of the teams with the single team.', `The hours of every one of the ${word} teams are paid.`),
        err((teams - 1) * first, 'Counted only the first units of the extra teams.', 'The later units are slower too, as each team stops earlier on the curve.'),
        err(all * first - one, 'Compared with teams that do not learn at all.', `Each team still learns on its ${each} units.`),
        err(clean(answer * (rate / 100)), 'Applied the rate to the difference.', 'Both totals already allow for learning.'),
      ],
    };
  },
  check(q) {
    const all = grab(q, /order for (\d+)/);
    const teams = /between two/.test(q.prompt.text) ? 2 : 4;
    const f = grab(q, /needs ([\d,]+) hours/);
    const r = (percents(q)[0] ?? NaN) / 100;
    return clean(all * f * (r ** Math.log2(all / teams) - r ** Math.log2(all)));
  },
});

export const figureTemplates: Template[] = [
  averageAfter, totalFor, repeatOrder, steady, byIndex, inBetween, labourOfRepeat, quote, rateFromAverages, rateFromSecond, unitsForTarget, fromHistory, twoTeams,
].map((t) => twoMarks(t as Template));
