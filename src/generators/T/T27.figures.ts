/**
 * T27 figure templates: expected breakdowns and contracts, time between failures and availability, services at fixed
 * intervals, and the ratios of a maintenance department. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { failures } from '@/engine/operations/replacement';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, readNumber, rupees, sum } from '../C/costing.shared';
import { DEC1, DEC2, PCT1, PLAN, RUPEE, SERVICED, failTable, pickShop, record, recordTable } from './T27.shared';
import { at, chancesOf, column, lifeOf, pickLife, short, twoMarks, upTo, wholeNumber, word } from './T28.shared';

type Q = Parameters<typeof amounts>[0];
/** Breakdowns and months of a printed record. */
const readRecord = (q: Q) => {
  const n = column(q, 1);
  return { all: n.reduce((a, m, x) => a + m * x, 0), months: sum(n) };
};
const products = (times: readonly number[]) => times.map((n, x) => `${x} × ${n}`).slice(1).join(' + ');
const AVERAGE = 'Take the record as a fair picture of the months to come.';

// ---------------------------------------------------------------- c3: expected breakdowns

const expected = figureTemplate({
  id: 'T27.expected-breakdowns',
  conceptId: 'c3',
  difficulty: 'easy',
  format: DEC2,
  build(rng) {
    const s = pickShop(rng);
    const r = record(rng);
    if (r === null) return null;
    const most = r.times.indexOf(Math.max(...r.times));
    return {
      text: `${s.where} has a record of ${r.months} months. How many breakdowns of its ${s.many} are to be expected in a month, on average?`,
      tables: [recordTable(r)],
      conventions: [AVERAGE],
      hints: ['How many breakdowns were there in all these months together?'],
      working: [
        { title: 'All breakdowns', text: `${products(r.times)} = ${r.all}` },
        { title: 'For a month', text: `${r.all} ÷ ${r.months} = ${toDecimals(r.mean, 2)}` },
      ],
      explanation: `${r.all} breakdowns in ${r.months} months make ${toDecimals(r.mean, 2)} a month. No single month has this number. It is an average for many months.`,
      answer: r.mean,
      errors: [
        err(2, 'Averaged the numbers from 0 to 4 without their months.', 'Some numbers came up far more often than others.', true),
        err(most, 'Took the most frequent number.', 'All months count, not only the most common kind.'),
        err(r.all / (r.months - at(r.times, 0)), 'Left out the months without a breakdown.', 'A month with none is a month too, and lowers the average.'),
        err(r.months / r.all, 'Divided the wrong way round.', 'This gives months for each breakdown.'),
        err(r.all / 5, 'Divided by the number of lines.', 'The table covers many months, not five.'),
      ],
    };
  },
  check: (q) => readRecord(q).all / readRecord(q).months,
});

const monthlyCost = figureTemplate({
  id: 'T27.monthly-cost-of-breakdowns',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const r = record(rng);
    if (r === null) return null;
    const repair = rng.step(800, 4000, 100);
    const hours = rng.int(2, 6);
    const lost = rng.step(300, 1500, 100);
    const each = repair + hours * lost;
    const answer = r.mean * each;
    if (!wholeNumber(answer)) return null;
    return {
      text: `${s.where} has a record of its breakdowns. A breakdown costs ${rupees(repair)} for the repair. The ${s.one} stands still for ${hours} hours, and each of these hours costs ${rupees(lost)} of lost contribution. What do breakdowns cost in a month on average?`,
      tables: [recordTable(r)],
      conventions: [AVERAGE],
      hints: ['Find the cost of one breakdown first, then the expected number in a month.'],
      working: [
        { title: 'One breakdown', text: `${rupees(repair)} + ${hours} × ${rupees(lost)} = ${rupees(each)}` },
        { title: 'Expected number', text: `(${products(r.times)}) ÷ ${r.months} = ${short(r.mean)} a month` },
        { title: 'Cost of a month', text: `${short(r.mean)} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `Each breakdown costs ${rupees(each)}, lost contribution included. With ${short(r.mean)} a month, this is ${rupees(answer)}.`,
      answer,
      errors: [
        err(r.mean * repair, 'Counted only the repair.', `The standstill costs ${rupees(hours * lost)} each time as well.`, true),
        err(2 * each, 'Averaged the numbers from 0 to 4 without their months.', 'Each number must be weighed with the months in which it came up.'),
        err(r.mean * (repair + lost), 'Counted one hour of lost contribution.', `Each standstill lasts ${hours} hours.`),
        err((r.all / (r.months - at(r.times, 0))) * each, 'Left out the months without a breakdown.', 'Those months lower the average.'),
        err(r.mean * hours * lost, 'Counted only the lost contribution.', 'The repair must be paid for too.'),
      ],
    };
  },
  check: (q) => {
    const [repair = NaN, lost = NaN] = amounts(q);
    const r = readRecord(q);
    return (r.all * (repair + grab(q, /still for (\d+) hours/) * lost)) / r.months;
  },
});

const contractSaving = figureTemplate({
  id: 'T27.saving-by-a-contract',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const now = rng.int(14, 34) / 10;
    const left = rng.int(3, 9) / 10;
    const each = rng.step(2000, 9000, 500);
    const gain = (now - left) * each;
    const fee = 100 * Math.round((gain * (0.35 + 0.45 * rng.next())) / 100);
    const answer = Math.round(gain - fee);
    if (answer < 500) return null;
    const cost = (x: number) => Math.round(x * each);
    return {
      text: `${s.where} has ${short(now)} breakdowns a month on average. Each costs ${rupees(each)}. A service firm offers a contract for ${rupees(fee)} a month. With its inspections, ${short(left)} breakdowns a month are to be expected, and the owner still pays for these. How much does the contract save in a month?`,
      conventions: ['The numbers of breakdowns are averages.'],
      hints: ['With the contract, the owner pays two things.'],
      working: [
        { title: 'Without the contract', text: `${short(now)} × ${rupees(each)} = ${rupees(cost(now))}` },
        { title: 'With the contract', text: `${rupees(fee)} + ${short(left)} × ${rupees(each)} = ${rupees(fee + cost(left))}` },
        { title: 'Saving', text: `${rupees(cost(now))} − ${rupees(fee + cost(left))} = ${rupees(answer)}` },
      ],
      explanation: `The contract costs ${rupees(fee)} and lowers the average by ${short(now - left)} a month, worth ${rupees(Math.round(gain))}. The difference of ${rupees(answer)} is saved.`,
      answer,
      errors: [
        err(cost(now) - fee, 'Forgot the breakdowns that remain.', `${short(left)} breakdowns a month still cost ${rupees(cost(left))}.`, true),
        err(gain, 'Forgot the fee.', `The contract costs ${rupees(fee)} a month.`),
        err(fee + cost(left), 'Gave the cost with the contract.', 'The saving is the difference between both ways.'),
        err(gain - fee - cost(left), 'Took off the breakdowns that remain twice.', `${short(now)} − ${short(left)} = ${short(now - left)} is already without them.`),
      ],
    };
  },
  check: (q) => {
    const [each = NaN, fee = NaN] = amounts(q);
    const [now, left] = [grab(q, /has ([\d.]+) breakdowns/), grab(q, /inspections, ([\d.]+) breakdowns/)];
    return Math.round(now * each - fee - left * each);
  },
});

const highestFee = figureTemplate({
  id: 'T27.highest-fee-for-a-contract',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const r = record(rng);
    if (r === null) return null;
    const each = rng.step(2000, 9000, 500);
    const left = rng.pick([0.4, 0.5, 0.6, 0.8, 1]);
    if (r.mean < left + 0.6) return null;
    const answer = (r.mean - left) * each;
    if (!wholeNumber(answer)) return null;
    const plain = r.all / (r.months - at(r.times, 0));
    return {
      text: `${s.where} has the record of breakdowns below. Each breakdown costs ${rupees(each)}. With a service contract, the average would go down to ${left === 1 ? 'one breakdown' : `${short(left)} breakdowns`} a month, for which the owner still pays. What is the highest monthly fee at which the contract costs no more than going on as now?`,
      tables: [recordTable(r)],
      conventions: [AVERAGE],
      hints: ['How many breakdowns a month does the contract avoid?'],
      working: [
        { title: 'Expected number now', text: `(${products(r.times)}) ÷ ${r.months} = ${short(r.mean)} a month` },
        { title: 'Breakdowns avoided', text: `${short(r.mean)} − ${short(left)} = ${short(r.mean - left)} a month` },
        { title: 'Highest fee', text: `${short(r.mean - left)} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `The contract is worth what the avoided breakdowns would have cost: ${rupees(answer)} a month. At a higher fee, the owner is better off without it.`,
      answer,
      errors: [
        err(r.mean * each, 'Forgot the breakdowns that remain.', `The owner still pays for ${short(left)} a month.`, true),
        err(Math.abs(2 - left) * each, 'Averaged the numbers from 0 to 4 without their months.', 'Each number must be weighed with the months in which it came up.'),
        err((plain - left) * each, 'Left out the months without a breakdown.', 'Those months lower the average.'),
        err((r.mean + left) * each, 'Added the breakdowns that remain.', 'They are a cost with the contract, so they lower the fee that it is worth.'),
        err(left * each, 'Valued the breakdowns that remain.', 'The fee is worth paying for those that are avoided.'),
      ],
    };
  },
  check: (q) => {
    const r = readRecord(q);
    const left = /down to one breakdown/.test(q.prompt.text) ? 1 : grab(q, /down to ([\d.]+) breakdowns/);
    return (r.all / r.months - left) * (amounts(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- c4: time between failures

const meanTime = figureTemplate({
  id: 'T27.mean-time-between-failures',
  conceptId: 'c4',
  difficulty: 'easy',
  format: DEC1,
  build(rng) {
    const s = pickShop(rng);
    const fails = rng.int(4, 9);
    const repair = fails * rng.int(3, 9);
    const mtbf = rng.int(40, 180);
    const hours = fails * mtbf + repair;
    return {
      text: `In a quarter, a ${s.one} should have been ready for ${count(hours)} hours. It broke down ${fails} times. The repairs took ${repair} hours in all, and it ran for the rest of the time. What is the mean time between failures, in hours?`,
      conventions: ['Mean time between failures is counted in hours of running.'],
      hints: ['For how many hours did it really run?'],
      working: [
        { title: 'Hours of running', text: `${count(hours)} − ${repair} = ${count(hours - repair)}` },
        { title: 'Mean time between failures', text: `${count(hours - repair)} ÷ ${fails} = ${mtbf} hours` },
      ],
      explanation: `It ran for ${count(hours - repair)} hours and failed ${fails} times, so on average it ran for ${mtbf} hours before a failure.`,
      answer: mtbf,
      errors: [
        err(hours / fails, 'Counted the hours of repair as running time.', `For ${repair} hours it stood still.`, true),
        err((hours - 2 * repair) / fails, 'Took off the hours of repair twice.', `They are ${repair} hours in all, for all ${fails} repairs together.`),
        err((hours - repair) / (fails - 1), 'Divided by one less than the number of failures.', `There was a run before each of the ${fails} failures.`),
        err((hours - repair) / (fails + 1), 'Divided by one more than the number of failures.', `There were ${fails} failures.`),
        err((hours + repair) / fails, 'Added the hours of repair.', 'They are part of the hours in which it should have been ready.'),
      ],
    };
  },
  check: (q) => (grab(q, /ready for ([\d,]+) hours/) - grab(q, /took (\d+) hours/)) / grab(q, /down (\d+) times/),
});

const availability = figureTemplate({
  id: 'T27.availability',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PCT1,
  build(rng) {
    const s = pickShop(rng);
    const run = rng.int(18, 90) * 2;
    const repair = rng.int(4, 20);
    const round = run + repair;
    const ready = rng.bool();
    const [part, share] = ready ? [run, 'Availability'] : [repair, 'Share under repair'];
    const answer = (100 * part) / round;
    return {
      text: `A ${s.one} runs for ${run} hours on average before it fails. Then it takes ${repair} hours on average until it runs again. For what share of the time is it ${ready ? 'available' : '**not** available'}?`,
      hints: ['One round consists of a run and a repair.'],
      working: [
        { title: 'One round', text: `${run} + ${repair} = ${round} hours` },
        { title: share, text: `${part} ÷ ${round} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Of each ${round} hours, it ${ready ? `can be used for ${run}` : `is under repair for ${repair}`}. That is ${toDecimals(answer, 1)}%.`,
      answer,
      errors: ready
        ? [
            err(100 - (100 * repair) / run, 'Divided the repair time by the running time.', 'The base is the whole round of running and repair.', true),
            err((100 * repair) / round, 'Gave the share of the time under repair.', 'The question asks for the share in which it can be used.'),
            err((100 * (run - repair)) / round, 'Took off the repair time twice.', 'The running time does not contain the repair.'),
            err((100 * run) / (run + 2 * repair), 'Counted the repair twice in the round.', 'One run is followed by one repair.'),
          ]
        : [
            err((100 * repair) / run, 'Divided by the running time.', 'The base is the whole round of running and repair.', true),
            err((100 * run) / round, 'Gave the share in which it can be used.', 'The question asks for the time under repair.'),
            err((100 * repair) / (run + 2 * repair), 'Counted the repair twice in the round.', 'One run is followed by one repair.'),
            err((50 * repair) / round, 'Halved the time for a repair.', `A repair takes ${repair} hours from the failure on.`),
          ],
    };
  },
  check: (q) => {
    const [run, repair] = [grab(q, /runs for (\d+) hours/), grab(q, /takes (\d+) hours/)];
    return (100 * (/not\*\* available/.test(q.prompt.text) ? repair : run)) / (run + repair);
  },
});

const yearly = figureTemplate({
  id: 'T27.yearly-cost-of-repairs',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const machines = rng.step(10, 80, 5);
    const each = rng.step(200, 2400, 100);
    const pct = pickLife(rng, rng.pick([4, 5] as const), (x) => wholeNumber((12 * machines * each) / lifeOf(x)) && wholeNumber((12 * machines) / lifeOf(x)));
    if (pct === null) return null;
    const life = lifeOf(pct);
    const repairs = (12 * machines) / life;
    const plain = (pct.length + 1) / 2;
    return {
      text: `${s.where} has ${machines} ${s.many}. The table shows how long they run after a repair until they fail again. Attending to a failure costs ${rupees(each)}. What do failures cost in a year on average, if nothing is done to prevent them?`,
      tables: [table(['Month after the repair', 'Share that fails in this month'], pct.map((p, i) => [String(i + 1), `${p}%`]))],
      conventions: ['Take each failure as falling at the end of its month. The time for a repair is left out.'],
      hints: ['How many months does one of them run on average? How many failures does that make in twelve months?'],
      working: [
        { title: 'Average run', text: `${pct.map((p, i) => `${i + 1} × ${short(p / 100)}`).join(' + ')} = ${short(life)} months` },
        { title: 'Failures in a year', text: `${machines} × 12 ÷ ${short(life)} = ${count(Math.round(repairs))}` },
        { title: 'Cost', text: `${count(Math.round(repairs))} × ${rupees(each)} = ${rupees(repairs * each)}` },
      ],
      explanation: `Each ${s.one} fails every ${short(life)} months on average. All ${machines} together need ${count(Math.round(repairs))} repairs a year.`,
      answer: Math.round(repairs * each),
      errors: [
        err((machines * each * 12) / plain, 'Averaged the months without their shares.', 'Each month must be weighed with the share that fails in it.', true),
        err((machines * each * 12) / (life - 0.5), 'Took the failures as falling in the middle of the months.', 'Here they are taken at the end of the month.'),
        err((machines * each * 12 * Math.max(...pct)) / 100, 'Took the worst month for every month.', `On average, a ${s.one} fails once in ${short(life)} months.`),
        err(machines * each * 12, 'Took one failure for each machine in each month.', `A ${s.one} runs for ${short(life)} months on average.`),
        err((machines * each * 12) / pct.length, 'Divided by the longest run.', 'Many fail earlier.'),
      ],
    };
  },
  check: (q) => (12 * grab(q, /has (\d+) /) * (amounts(q)[0] ?? NaN) * 100) / column(q, 1).reduce((a, p, i) => a + p * (i + 1), 0),
});

const TESTED = [
  { many: 'lamps', firm: 'Ujala Lamps' }, { many: 'small motors', firm: 'Pavan Motors' }, { many: 'pumps', firm: 'Jaldhara Pumps' },
  { many: 'screens', firm: 'Drishti Screens' }, { many: 'chargers', firm: 'Tarang Chargers' }, { many: 'fans', firm: 'Malaya Fans' },
] as const;

const fromTest = figureTemplate({
  id: 'T27.failures-expected-from-a-test',
  conceptId: 'c4',
  difficulty: 'complex',
  format: { dp: 0, text: (n) => count(n), roundingNote: 'Figures in the options are rounded to the nearest whole number.' },
  build(rng) {
    const x = rng.pick(TESTED);
    const n = rng.step(50, 200, 10);
    const hours = rng.step(500, 2000, 100);
    const k = rng.int(2, 8);
    const sold = rng.step(2000, 20000, 1000);
    const day = rng.int(2, 10);
    const tested = n * hours - (k * hours) / 2;
    const used = sold * day * 365;
    const exact = (used * k) / tested;
    const answer = Math.round(exact);
    if (exact > 0.45 * sold || answer < 100 || Math.abs(exact - Math.floor(exact) - 0.5) < 0.01) return null;
    return {
      text: `${x.firm} tested ${n} ${x.many} for ${count(hours)} hours each. ${word(k).charAt(0).toUpperCase()}${word(k).slice(1)} failed during the test. ${count(sold)} pieces have been sold, and each is used for ${day} hours a day on average. How many failures are to be expected in a year of 365 days?`,
      conventions: ['Those that failed in the test are taken to have run for half of its time.', 'The risk of failure in an hour is taken to be the same at any age.', 'Give the number to the nearest whole piece.'],
      hints: ['How many hours of running did the test cover, all pieces together?'],
      working: [
        { title: 'Hours of the test', text: `${n} × ${count(hours)} − ${k} × ${count(hours / 2)} = ${count(tested)}` },
        { title: 'Mean time between failures', text: `${count(tested)} ÷ ${k} = ${short(tested / k)} hours` },
        { title: 'Hours of use in a year', text: `${count(sold)} × ${day} × 365 = ${count(used)}` },
        { title: 'Expected failures', text: `${count(used)} × ${k} ÷ ${count(tested)} = ${count(answer)}` },
      ],
      explanation: `The test had ${k} failures in ${count(tested)} hours. At the same rate, ${count(used)} hours of use bring about ${count(answer)} failures.`,
      answer,
      errors: [
        err((k / n) * sold, 'Carried the share that failed in the test over to a year.', `The test ran for ${count(hours)} hours, but a year of use has ${count(day * 365)} hours.`, true),
        err((sold * 24 * 365 * k) / tested, 'Took the pieces to run day and night.', `They are used for ${day} hours a day.`),
        err(exact / k, 'Took one failure in the test.', `There were ${k}.`),
        err(tested / k / day, 'Turned the time between failures into days.', 'That is how long one piece runs. The question asks for the failures of all pieces.'),
      ],
    };
  },
  check: (q) => {
    const [n, hours, sold, day] = [grab(q, /tested (\d+)/), grab(q, /for ([\d,]+) hours each/), grab(q, /test\. ([\d,]+) pieces/), grab(q, /for (\d+) hours a day/)];
    const k = upTo(8).find((i) => new RegExp(`\\. ${word(i)} failed`, 'i').test(q.prompt.text)) ?? NaN;
    return Math.round((sold * day * 365) / ((hours * (n - k / 2)) / k));
  },
});

const fasterRepair = figureTemplate({
  id: 'T27.gain-from-faster-repairs',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const gain = rng.step(200, 1500, 50);
    // The year is a whole number of rounds of running and repair, both before and after.
    let [run, slow, fast, year] = [0, 0, 0, NaN];
    for (let i = 0; i < 200 && !(year >= 1500 && year <= 6500); i++) {
      run = rng.int(30, 95);
      slow = rng.int(6, 18);
      fast = rng.int(2, Math.floor(0.45 * slow));
      let both = run + slow;
      while (both % (run + fast) !== 0) both += run + slow;
      year = both * rng.int(1, 12);
    }
    if (!(year >= 1500 && year <= 6500)) return null;
    const [a, b] = [(year * run) / (run + slow), (year * run) / (run + fast)];
    if (!wholeNumber(a) || !wholeNumber(b)) return null;
    const answer = Math.round(b - a) * gain;
    return {
      text: `A ${s.one} is needed for ${count(year)} hours a year. It runs for ${run} hours on average before it fails, and a repair takes ${slow} hours. With spare parts at hand, a repair would take only ${fast} hours. Each hour of running earns a contribution of ${rupees(gain)}. How much more contribution would the ${s.one} earn in a year?`,
      conventions: ['All output can be sold. The time between failures stays the same.'],
      hints: ['For what share of the time is it available now, and afterwards?'],
      working: [
        { title: 'Hours of running now', text: `${count(year)} × ${run} ÷ (${run} + ${slow}) = ${count(Math.round(a))}` },
        { title: 'With faster repairs', text: `${count(year)} × ${run} ÷ (${run} + ${fast}) = ${count(Math.round(b))}` },
        { title: 'More contribution', text: `(${count(Math.round(b))} − ${count(Math.round(a))}) × ${rupees(gain)} = ${rupees(answer)}` },
      ],
      explanation: `It fails as often for each hour of running, but it is back sooner. This gives ${count(Math.round(b - a))} more hours of running a year, worth ${rupees(answer)}.`,
      answer,
      errors: [
        err((slow - fast) * (year / run) * gain, 'Took the whole year as running time.', 'The machine does not run during repairs, so there are fewer failures than that.', true),
        err(((slow - fast) * year * gain) / (run + slow), 'Kept the number of failures of today.', 'It runs for more hours than before, so it also fails a little more often.'),
        err(year * gain - b * gain, 'Valued the hours of repair that remain.', 'The question asks for the hours that are gained.'),
        err(year * gain - a * gain, 'Valued all hours of repair of today.', `Even with parts at hand, a repair takes ${fast} hours.`),
      ],
    };
  },
  check: (q) => {
    const [year, run, slow, fast] = [grab(q, /for ([\d,]+) hours a year/), grab(q, /runs for (\d+) hours/), grab(q, /repair takes (\d+) hours/), grab(q, /only (\d+) hours/)];
    return year * run * (1 / (run + fast) - 1 / (run + slow)) * (amounts(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- c5: services at fixed intervals

const between = figureTemplate({
  id: 'T27.breakdowns-between-services',
  conceptId: 'c5',
  difficulty: 'medium',
  format: DEC1,
  build(rng) {
    const s = pickShop(rng);
    const machines = rng.step(50, 300, 50);
    const pct = pickLife(rng, rng.pick([4, 5] as const));
    if (pct === null) return null;
    const p = chancesOf(pct);
    const [f1, f2] = failures(machines, p, { periods: 2 }) as [number, number];
    const answer = f1 + f2;
    if (!wholeNumber(10 * answer)) return null;
    const [p1, p2] = [at(p, 0), at(p, 1)];
    return {
      text: `${s.where} has ${machines} ${s.many}. All are serviced on the same day, every **two months**. How many breakdowns are to be expected from one service to the next?`,
      tables: [failTable(pct)],
      conventions: [SERVICED, 'Expected numbers need not be whole.'],
      hints: ['A machine that was repaired after the first month can fail again in the second.'],
      working: [
        { title: 'First month', text: `${machines} × ${short(p1)} = ${short(f1)}` },
        { title: 'Second month', text: `${machines} × ${short(p2)} + ${short(f1)} × ${short(p1)} = ${short(f2)}` },
        { title: 'Together', text: `${short(f1)} + ${short(f2)} = ${short(answer)}` },
      ],
      explanation: `${short(machines * (p1 + p2))} fail for the first time in these two months. Of the ${short(f1)} that were repaired after the first month, ${short(f1 * p1)} fail again. Together ${short(answer)}.`,
      answer,
      errors: [
        err(machines * (p1 + p2), 'Forgot that a repaired machine can fail again.', `Of the ${short(f1)} repaired after month 1, ${short(p1 * 100)}% fail in their first month.`, true),
        err(f2, 'Gave the breakdowns of the second month alone.', 'Those of the first month belong to the interval too.'),
        err(machines * (p1 + p2) + f1 * p2, 'Gave the repaired machines the share of the second month.', 'After the repair they are in their first month again.'),
        err(2 * f1, 'Took the first month twice.', 'In the second month the machines have another risk.'),
        err(machines * p2, 'Used only the share of the second month.', 'Two months pass between the services.'),
      ],
    };
  },
  check: (q) => {
    const [m, [a = NaN, b = NaN]] = [grab(q, /has (\d+) /), column(q, 1).map((x) => x / 100)];
    return m * (a + b + a * a);
  },
});

const planCost = figureTemplate({
  id: 'T27.monthly-cost-of-a-service-plan',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const machines = rng.step(20, 120, 10);
    const m = rng.int(2, 4);
    const service = rng.step(100, 600, 50);
    const repair = service * rng.int(4, 9);
    const broken = Math.round(machines * m * (0.06 + 0.06 * rng.next()));
    const total = machines * service + broken * repair;
    if (total % m !== 0) return null;
    const answer = total / m;
    return {
      text: `${s.where} services its ${machines} ${s.many} every ${word(m)} months, for ${rupees(service)} each. From one service to the next, ${broken} breakdowns are to be expected in all. Each costs ${rupees(repair)}. What does this plan cost in a month on average, breakdowns included?`,
      hints: [`Add up all costs of ${word(m)} months first.`],
      working: [
        { title: 'Service', text: `${machines} × ${rupees(service)} = ${rupees(machines * service)}` },
        { title: 'Breakdowns', text: `${broken} × ${rupees(repair)} = ${rupees(broken * repair)}` },
        { title: 'For a month', text: `(${rupees(machines * service)} + ${rupees(broken * repair)}) ÷ ${m} = ${rupees(answer)}` },
      ],
      explanation: `In ${word(m)} months the firm pays ${rupees(total)}, for one service of all ${s.many} and for ${broken} repairs. That is ${rupees(answer)} a month.`,
      answer,
      errors: [
        err((machines * service) / m + broken * repair, 'Took the breakdowns of the interval for those of a month.', `The ${broken} breakdowns fall in ${word(m)} months.`, true),
        err(machines * service + (broken * repair) / m, 'Charged a service to each month.', `It is done once in ${word(m)} months.`),
        err((broken * repair) / m, 'Left out the service.', 'The plan pays for the service of all machines too.'),
        err((machines * service) / m, 'Left out the breakdowns.', 'Some machines still fail between two services.'),
        err(total, `Gave the cost of ${word(m)} months.`, 'The question asks for one month.'),
      ],
    };
  },
  check: (q) => {
    const [service = NaN, repair = NaN] = amounts(q);
    const m = upTo(4).find((i) => q.prompt.text.includes(`every ${word(i)} months`)) ?? NaN;
    return (grab(q, /its (\d+) /) * service + grab(q, /next, (\d+) breakdowns/) * repair) / m;
  },
});

const everyM = (m: number) => (m === 1 ? 'Every month' : `Every ${word(m)} months`);

const bestInterval = computedTextTemplate({
  id: 'T27.best-service-interval',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const s = pickShop(rng);
    const machines = rng.step(40, 200, 20);
    const want = rng.pick([1, 2, 3, 4]);
    for (let i = 0; i < 60; i++) {
      const pct = pickLife(rng, 5);
      if (pct === null) return null;
      const service = rng.step(100, 500, 50);
      const repair = service * rng.int(3, 14);
      const fails = failures(machines, chancesOf(pct), { periods: 4 });
      const rows = upTo(4).map((m) => {
        const f = Math.round(sum(fails.slice(0, m)));
        return { m, f, average: (machines * service + f * repair) / m };
      });
      const best = rows[want - 1] as (typeof rows)[number];
      if (rows.some((r) => r !== best && r.average < 1.012 * best.average)) continue;
      if (rows.some((r, k) => k > 0 && (r.average < (rows[k - 1] as typeof r).average) !== (r.m <= want))) continue;
      const say = (r: (typeof rows)[number]) => rupees(Math.round(r.average));
      const key = want === 4 ? 1 : 4;
      return {
        text: `${s.where} has ${machines} ${s.many}. A service of all of them costs ${rupees(service)} for each. A breakdown costs ${rupees(repair)}. The table shows how many breakdowns are to be expected from one service to the next. Which interval costs least?`,
        tables: [table(['Service every … months', 'Breakdowns from one service to the next'], rows.map((r) => [String(r.m), count(r.f)]))],
        conventions: [PLAN, 'Only the four plans offered are open. Monthly costs in the solution are rounded to the nearest rupee.'],
        hints: ['For each plan: one service of all machines and all breakdowns up to the next, divided by the months.'],
        working: rows.map((r) => ({ title: everyM(r.m), text: `(${rupees(machines * service)} + ${count(r.f)} × ${rupees(repair)}) ÷ ${r.m} = ${say(r)}` })),
        explanation: `${everyM(want)} is best, with ${say(best)} a month.${want === 1 ? '' : ' More frequent services cost more than they save.'}${want === 4 ? '' : ' With a longer interval, breakdowns cost more than is saved on services.'}`,
        correct: everyM(want),
        errors: rows.filter((r) => r !== best).map((r) =>
          err(everyM(r.m), r.m === 4 ? 'Looked for the lowest cost of services.' : r.m === 1 ? 'Looked for the fewest breakdowns.' : r.m < want ? 'Stopped while the monthly cost was still falling.' : 'Went on after the monthly cost had begun to rise.', `This plan costs ${say(r)} a month, against ${say(best)} for the best one.`, r.m === key ? true : undefined)),
      };
    }
    return null;
  },
  check: (q) => {
    const [service = NaN, repair = NaN] = amounts(q);
    const n = grab(q, /has (\d+) /);
    const costs = column(q, 1).map((f, i) => (n * service + f * repair) / (i + 1));
    return everyM(costs.indexOf(Math.min(...costs)) + 1);
  },
});

// ---------------------------------------------------------------- c6: measures of the department

const downtime = figureTemplate({
  id: 'T27.downtime-rate',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PCT1,
  build(rng) {
    const s = pickShop(rng);
    const [days, hours, machines] = [rng.int(20, 26), rng.pick([8, 10, 12, 16]), rng.int(5, 30)];
    const all = days * hours * machines;
    const down = Math.round(all * (0.03 + 0.09 * rng.next()));
    const answer = (100 * down) / all;
    return {
      text: `${s.where} has ${machines} ${s.many}. In a month with ${days} working days of ${hours} hours, they stood still for maintenance and repair for ${count(down)} machine hours in all. What was the downtime rate?`,
      conventions: ['Downtime rate = hours of standstill ÷ hours in which the machines should have been ready.'],
      hints: ['How many machine hours should have been ready in the month?'],
      working: [
        { title: 'Hours that should be ready', text: `${machines} × ${days} × ${hours} = ${count(all)}` },
        { title: 'Downtime rate', text: `${count(down)} ÷ ${count(all)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Of ${count(all)} machine hours, ${count(down)} were lost. That is ${toDecimals(answer, 1)}%. The figure says something only beside that of earlier months or of a similar works.`,
      answer,
      errors: [
        err((100 * down) / (all - down), 'Divided by the hours of running.', 'The base is all hours in which the machines should have been ready.', true),
        err((100 * down) / (30 * hours * machines), 'Counted 30 days in the month.', `The works was open on ${days} days.`),
        err((100 * down) / (days * 24 * machines), 'Counted the whole day.', `The works is open for ${hours} hours a day.`),
        err((100 * down) / (days * machines * 8), 'Took a day of 8 hours.', `A working day has ${hours} hours here.`),
        err(100 - answer, 'Gave the share in which the machines were ready.', 'The question asks for the time lost.'),
      ],
    };
  },
  check: (q) => (100 * grab(q, /repair for ([\d,]+) machine hours/)) / (grab(q, /has (\d+) /) * grab(q, /with (\d+) working days/) * grab(q, /days of (\d+) hours/)),
});

const planned = figureTemplate({
  id: 'T27.share-of-planned-work',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PCT1,
  build(rng) {
    const s = pickShop(rng);
    const [service, inspect, repair] = [rng.step(120, 480, 10), rng.step(60, 240, 10), rng.step(150, 700, 10)];
    const all = service + inspect + repair;
    const answer = (100 * (service + inspect)) / all;
    return {
      text: `The fitters of a works with many ${s.many} spent ${service} hours on planned services, ${inspect} hours on planned inspections and ${repair} hours on breakdowns in a month. What share of their work was planned?`,
      conventions: ['Share of planned work = labour hours on planned maintenance ÷ all labour hours on maintenance.'],
      hints: ['Which of the three kinds of work was planned?'],
      working: [
        { title: 'Planned', text: `${service} + ${inspect} = ${service + inspect} hours` },
        { title: 'All work', text: `${service + inspect} + ${repair} = ${count(all)} hours` },
        { title: 'Share', text: `${service + inspect} ÷ ${count(all)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `${toDecimals(answer, 1)}% of the work was planned. The higher this share, the less the fitters are driven by breakdowns.`,
      answer,
      errors: [
        err((100 * service) / all, 'Left out the inspections.', 'They are planned too.', true),
        err((100 * repair) / all, 'Gave the share of the breakdowns.', 'The question asks for the planned work.'),
        err((100 * repair) / (service + inspect), 'Divided the breakdowns by the planned work.', 'The base is all work, and the planned part stands above the line.'),
        err((100 * service) / (service + repair), 'Left the inspections out altogether.', 'They belong to the planned work and to all work.'),
        err((100 * inspect) / all, 'Counted only the inspections.', 'Planned services are planned work as well.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c] = [grab(q, /spent (\d+) hours/), grab(q, /services, (\d+) hours/), grab(q, /and (\d+) hours on breakdowns/)];
    return (100 * (a + b)) / (a + b + c);
  },
});

const frequency = figureTemplate({
  id: 'T27.frequency-of-breakdowns',
  conceptId: 'c6',
  difficulty: 'medium',
  format: DEC2,
  build(rng) {
    const s = pickShop(rng);
    const [machines, days, hours, down] = [rng.int(6, 30), rng.int(20, 26), rng.pick([8, 10, 12, 16]), rng.step(20, 300, 10)];
    const all = machines * days * hours;
    const n = rng.int(6, 36);
    if (down > 0.12 * all || down < 2 * n) return null;
    const ran = all - down;
    const answer = (1000 * n) / ran;
    if (answer < 0.8 || answer > 15) return null;
    return {
      text: `${s.where} has ${machines} ${s.many}. In a month with ${days} working days of ${hours} hours there were ${n} breakdowns, and ${down} machine hours were lost by them. How many breakdowns came to each **1,000 hours of running**?`,
      conventions: ['Hours of running are the machine hours of the working days less the hours lost.'],
      hints: ['How many hours did all machines together really run?'],
      working: [
        { title: 'Machine hours', text: `${machines} × ${days} × ${hours} = ${count(all)}` },
        { title: 'Hours of running', text: `${count(all)} − ${down} = ${count(ran)}` },
        { title: 'For 1,000 hours', text: `${n} ÷ ${count(ran)} × 1,000 = ${toDecimals(answer, 2)}` },
      ],
      explanation: `${n} breakdowns in ${count(ran)} hours of running make ${toDecimals(answer, 2)} for each 1,000 hours. In this form, months of different length can be compared.`,
      answer,
      errors: [
        err((1000 * n) / (days * hours), 'Counted the hours of one machine.', `All ${machines} machines ran.`, true),
        err((1000 * n) / (machines * days * 24 - down), 'Counted 24 hours a day.', `The working day has ${hours} hours.`),
        err((1000 * n) / (machines * hours * 30 - down), 'Counted 30 days in the month.', `The works was open on ${days} days.`),
        err((1000 * down) / ran, 'Used the hours lost in place of the number of breakdowns.', 'The question asks how often machines failed, not for how long.'),
      ],
    };
  },
  check: (q) => (1000 * grab(q, /were (\d+) breakdowns/)) / (grab(q, /has (\d+) /) * grab(q, /with (\d+) working/) * grab(q, /days of (\d+) hours/) - grab(q, /and (\d+) machine hours/)),
});

// ---------------------------------------------------------------- c2: the reserve machine

const KEY_MACHINES = [
  { where: 'The dyeing hall of Rangoli Textiles', one: 'boiler' }, { where: 'The cold store of Shital Foods', one: 'compressor' },
  { where: 'The mine of Khanij Stone', one: 'water pump' }, { where: 'The foundry of Agni Castings', one: 'blower' },
  { where: 'The bottling hall of Himsagar Drinks', one: 'capping machine' }, { where: 'The yard of Tarini Port', one: 'loading belt' },
] as const;

const reserve = figureTemplate({
  id: 'T27.does-a-standby-pay',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const s = rng.pick(KEY_MACHINES);
    const price = rng.step(200_000, 900_000, 50_000);
    const life = rng.pick([5, 8, 10]);
    const pct = rng.pick([8, 10, 12]);
    const care = rng.step(8_000, 40_000, 2_000);
    const lost = rng.step(1_000, 5_000, 250);
    const fails = rng.int(8, 24);
    const long = rng.int(4, 12);
    const interest = (price * pct) / 100;
    const cost = price / life + interest + care;
    const benefit = fails * long * lost;
    const answer = benefit - cost;
    if (answer < 0.12 * benefit) return null;
    return {
      text: `${s.where} depends on one ${s.one}. It fails ${fails} times a year on average, for ${long} hours each time, and each of these hours costs ${rupees(lost)} of lost contribution. A standby ${s.one} would avoid these losses. It costs ${rupees(price)}, lasts ${life} years without scrap value, and needs ${rupees(care)} a year for space and care. Interest is ${pct}% a year on the price. How much better off is the firm in a year with the standby?`,
      conventions: ['The price is spread evenly over the years. Interest is reckoned on the full price, as a simple rule.', 'Repairs of the main machine cost the same in both cases.'],
      hints: ['The standby costs three things in a year.'],
      working: [
        { title: 'Losses avoided', text: `${fails} × ${long} × ${rupees(lost)} = ${rupees(benefit)}` },
        { title: 'Cost of the standby', text: `${rupees(price)} ÷ ${life} + ${rupees(interest)} interest + ${rupees(care)} = ${rupees(cost)}` },
        { title: 'Gain in a year', text: `${rupees(benefit)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The standby costs ${rupees(cost)} a year and avoids losses of ${rupees(benefit)}. The firm is better off by ${rupees(answer)} a year.`,
      answer,
      errors: [
        err(answer + interest, 'Left out the interest.', `Money of ${rupees(price)} is tied up in a machine that mostly waits.`, true),
        err(benefit - interest - care, 'Left out the fall in value.', `${rupees(price / life)} of the price is used up each year.`),
        err(answer + care, 'Left out space and care.', 'A standby that is not looked after will not start.'),
        err(cost, 'Gave the yearly cost of the standby.', 'The losses that it avoids must be set against this cost.'),
        err(benefit - price - care, 'Charged the whole price to one year.', `The standby lasts ${life} years.`),
      ],
    };
  },
  check: (q) => {
    const [lost = NaN, price = NaN, care = NaN] = amounts(q);
    return grab(q, /fails (\d+) times/) * grab(q, /for (\d+) hours each/) * lost - price * (1 / grab(q, /lasts (\d+) years/) + readNumber(/is (\d+)% a year/.exec(q.prompt.text)?.[1]) / 100) - care;
  },
});

export const figureTemplates: Template[] = [
  expected, monthlyCost, contractSaving, highestFee, meanTime, availability, yearly, fromTest, fasterRepair, between, planCost, bestInterval, downtime, planned, frequency, reserve,
].map((t) => twoMarks(t as Template));
