/** R10 templates on caps and floors: payments, rows of payments, premiums as yearly rates, cost of loans and yield of deposits (c1 to c4). */
import { annuity, capPayment, floorPayment, premiumRate } from '@/engine/markets/capsFloors';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  CRORE, DAYS_365, RATE, RUPEES, TO_RUPEE, bps, crores, dec, err, f4, figureTemplate, firm, four, grab, keyed, patiently, pickBorrower, rupees, twoMarks,
} from './R08.shared';

const MONTHS = 'Interest is simple. A month counts as one twelfth of a year.';
const SETS = 'The rate set at the start of a period counts for the whole period.';
const INVESTORS = ['A pension fund', 'A school foundation', 'A hostel trust', 'A museum trust', 'A provident fund', 'A library trust'] as const;
const over = (rate: number, strike: number) => Math.max(0, rate - strike);

// ---------------------------------------------------------------- c1

const capPeriod = figureTemplate({
  id: 'R10.payment-under-a-cap',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const days = rng.pick([90, 91, 92, 181, 182, 183, 184]);
    const sum = rng.int(3, 16) * 5 * CRORE;
    const cap = rng.int(140, 170) * 5;
    const ref = cap + rng.int(6, 26) * 5;
    const m = rng.int(4, 9) * 10;
    const answer = capPayment(sum, ref / 100, cap / 100, days / 365);
    if (!firm(answer) || m === ref - cap) return null;
    const on = (bp: number, d = days) => (sum * bp * d) / 3_650_000;
    const who = pickBorrower(rng);
    return {
      text: `${who} has a loan at the reference rate + ${bps(m)} and has bought a cap at ${bps(cap)} on ${crores(sum)}. For a period of ${days} days the reference rate is set at ${bps(ref)}. How much does ${who} receive under the cap at the end of this period?`,
      conventions: [DAYS_365, TO_RUPEE],
      hints: ['Compare the reference rate with the cap. The cap knows nothing of the loan.', `The period has ${days} days.`],
      working: [
        { title: 'Above the cap', text: `${bps(ref)} − ${bps(cap)} = ${bps(ref - cap)}` },
        { title: 'Payment', text: `${rupees(sum)} × ${bps(ref - cap)} × ${days} ÷ 365 = ${rupees(answer)}` },
      ],
      explanation: `The loan costs ${bps(ref)} + ${bps(m)} for this period. With the payment, ${bps(cap)} + ${bps(m)} is left, and the premium comes on top.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(on(ref - cap + m), 'Added the margin of the lender.', `The cap looks at the reference rate alone. The margin of ${bps(m)} stays with the borrower.`),
        err(on(ref), 'Took the whole reference rate.', 'The seller of the cap pays only what lies above the ceiling.'),
        err((sum * (ref - cap)) / 10_000, 'Took a full year.', `The period has ${days} days.`),
        err(on(ref - cap, 365 - days), 'Took the rest of the year.', `The period has ${days} days.`),
        ...(ref - cap - m > 5 ? [err(on(ref - cap - m), 'Took the margin off.', 'The cap looks at the reference rate alone.')] : []),
      ], 2),
    };
  },
  check: (q) => (grab(q, /on ₹ (\d+) crore/) * CRORE * (grab(q, /set at ([\d.]+)%/) - grab(q, /cap at ([\d.]+)%/)) * grab(q, /period of (\d+) days/)) / 36_500,
});

const partCover = figureTemplate({
  id: 'R10.cap-on-a-part-of-the-loan',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RATE,
  build(rng) {
    const loan = rng.int(3, 10) * 10;
    const part = rng.pick([0.4, 0.5, 0.6, 0.75, 0.8]);
    const own = loan * part;
    if (!Number.isInteger(own)) return null;
    const cap = rng.int(140, 165) * 5;
    const ref = cap + rng.int(16, 44) * 5;
    const m = rng.int(8, 30) * 5;
    const p = rng.int(4, 12) * 5;
    const answer = ref + m - part * (ref - cap) + part * p;
    if (Math.abs(answer - Math.round(answer)) > 1e-6) return null;
    return {
      text: `${pickBorrower(rng)} has a loan of ₹ ${loan} crore at the reference rate + ${bps(m)}. To save premium, it has bought a cap at ${bps(cap)} on ₹ ${own} crore only. The premium comes to ${bps(p)} a year of the capped sum. The reference rate is ${bps(ref)}. What does the whole loan cost a year, with cap and premium?`,
      conventions: ['Loan and cap have the same dates. Give the cost as a rate on the whole loan.'],
      hints: ['Which part of the loan is covered?', 'Reckon in crores first, then divide by the loan.'],
      working: [
        { title: 'Lender', text: `${bps(ref)} + ${bps(m)} = ${bps(ref + m)} on ₹ ${loan} crore` },
        { title: 'Cap', text: `(${bps(ref)} − ${bps(cap)}) × ${own} ÷ ${loan} = ${bps(part * (ref - cap))} of the whole loan` },
        { title: 'Premium', text: `${bps(p)} × ${own} ÷ ${loan} = ${bps(part * p)} of the whole loan` },
        { title: 'Cost', text: `${bps(ref + m)} − ${bps(part * (ref - cap))} + ${bps(part * p)} = ${bps(answer)}` },
      ],
      explanation: `With a cap on the whole loan, the cost would be ${bps(cap + m + p)}. On the open part, high rates still hit in full.`,
      answer: answer / 100,
      errors: keyed(rng, [
        err((cap + m + p) / 100, 'Took the cap for the whole loan.', `Only ₹ ${own} crore of ₹ ${loan} crore are covered.`),
        err((ref + m - part * (ref - cap) + p) / 100, 'Put the premium on the whole loan.', 'It is due on the capped sum only.'),
        err((ref + m - part * (ref - cap)) / 100, 'Forgot the premium.', 'It is a part of the cost of the shelter.'),
        err((ref + m - (1 - part) * (ref - cap) + (1 - part) * p) / 100, 'Mixed up the covered and the open part.', `₹ ${own} crore are covered, ₹ ${loan - own} crore are open.`),
        err((ref + m) / 100, 'Left out the cap.', `It pays ${bps(ref - cap)} on ₹ ${own} crore.`),
      ], 2),
    };
  },
  check(q) {
    const [L, C] = [grab(q, /loan of ₹ (\d+) crore/), grab(q, /on ₹ (\d+) crore only/)];
    const [m, cap, p, r] = [grab(q, /rate \+ ([\d.]+)%/), grab(q, /cap at ([\d.]+)%/), grab(q, /comes to ([\d.]+)%/), grab(q, /rate is ([\d.]+)%/)];
    return (L * (r + m) - C * (r - cap) + C * p) / L;
  },
});

// ---------------------------------------------------------------- c2

const floorPeriod = figureTemplate({
  id: 'R10.payment-under-a-floor',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const months = rng.pick([1, 2, 3, 4, 6, 6]);
    const sum = rng.int(3, 24) * 5 * CRORE;
    const floor = rng.int(110, 140) * 5;
    const ref = floor - rng.int(4, 26) * 5;
    const answer = roundTo(floorPayment(sum, ref / 100, floor / 100, months / 12), 4);
    if (!Number.isInteger(answer)) return null;
    const on = (bp: number, m = months) => (sum * bp * m) / 120_000;
    return {
      text: `${rng.pick(INVESTORS)} holds floating rate notes of ${crores(sum)} and has bought a floor at ${bps(floor)} on the same sum. For a period of ${months} month${months > 1 ? 's' : ''} the reference rate is set at ${bps(ref)}. How much does the floor bring for this period?`,
      conventions: [MONTHS],
      hints: ['What is missing between the reference rate and the floor?', `The period has ${months} month${months > 1 ? 's' : ''}.`],
      working: [
        { title: 'Below the floor', text: `${bps(floor)} − ${bps(ref)} = ${bps(floor - ref)}` },
        { title: 'Payment', text: `${rupees(sum)} × ${bps(floor - ref)} × ${months} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `Notes and floor together bring ${bps(floor)} a year for this period, before the premium.`,
      answer,
      errors: keyed(rng, [
        err((sum * (floor - ref)) / 10_000, 'Took a full year.', `The period has ${months} month${months > 1 ? 's' : ''}.`),
        err(on(floor), 'Took the whole rate of the floor.', 'The notes bring the reference rate already. The floor adds only what is missing.'),
        err(on(ref), 'Took the interest on the notes.', 'This comes from the issuer, and not from the floor.'),
        err(on(floor - ref, 1), 'Took one month.', `The period has ${months} months.`),
        err(on(floor - ref) * 2, 'Counted the difference twice.', `${bps(floor)} − ${bps(ref)} = ${bps(floor - ref)}.`),
      ].filter((e) => Math.abs(e.value - answer) > 1).map((e) => ({ ...e, value: roundTo(e.value, 2) })), 2),
    };
  },
  check: (q) => (grab(q, /notes of ₹ (\d+) crore/) * CRORE * (grab(q, /floor at ([\d.]+)%/) - grab(q, /set at ([\d.]+)%/)) * grab(q, /period of (\d) month/)) / 1200,
});

const safeYield = figureTemplate({
  id: 'R10.yield-of-notes-with-a-floor',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const floor = rng.int(110, 140) * 5;
    const low = rng.bool(0.6);
    const ref = low ? floor - rng.int(6, 26) * 5 : floor + rng.int(6, 26) * 5;
    const less = rng.int(1, 5) * 5;
    const p = rng.int(4, 12) * 5 + rng.int(0, 4);
    const best = Math.max(ref, floor);
    if (less === p) return null;
    return {
      text: `${rng.pick(INVESTORS)} places money at the reference rate − ${bps(less)}. It has bought a floor at ${bps(floor)}, and the premium comes to ${bps(p)} a year. The reference rate for this year is ${bps(ref)}. What does the money bring in the year, with floor and premium?`,
      conventions: ['Deposit and floor are for the same sum and dates.'],
      hints: ['Does the floor pay at this rate?', 'Then take off what is lost to the bank and to the seller of the floor.'],
      working: [
        { title: 'Deposit', text: `${bps(ref)} − ${bps(less)} = ${bps(ref - less)}` },
        { title: 'Floor', text: low ? `${bps(floor)} − ${bps(ref)} = ${bps(floor - ref)}` : `${bps(ref)} is above ${bps(floor)}, so nothing is paid` },
        { title: 'Yield', text: `${bps(ref - less)}${low ? ` + ${bps(floor - ref)}` : ''} − ${bps(p)} = ${bps(best - less - p)}` },
      ],
      explanation: `The least that can happen is ${bps(floor)} − ${bps(less)} − ${bps(p)} = ${bps(floor - less - p)} a year.`,
      answer: (best - less - p) / 100,
      errors: keyed(rng, [
        err((Math.min(ref, floor) - less - p) / 100, 'Let the floor work the wrong way.', low ? 'Below the floor, the seller pays what is missing.' : 'Above the floor, the higher rate is kept.'),
        err((best - less) / 100, 'Forgot the premium.', `${bps(p)} a year has been paid for the floor.`),
        err((best - p) / 100, 'Forgot that the deposit brings less than the reference rate.', `${bps(less)} a year is missing.`),
        err((best - less + p) / 100, 'Added the premium.', 'The investor pays it.'),
        err((ref + floor - less - p) / 200, 'Took the middle of both rates.', 'The higher of the two counts.'),
      ], 2),
    };
  },
  check: (q) => Math.max(grab(q, /floor at ([\d.]+)%/), grab(q, /this year is ([\d.]+)%/)) - grab(q, /rate − ([\d.]+)%/) - grab(q, /comes to ([\d.]+)%/),
});

// ---------------------------------------------------------------- c3

const row = figureTemplate({
  id: 'R10.row-of-payments-under-a-cap',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const sum = rng.int(2, 12) * 10 * CRORE;
    const cap = rng.int(140, 165) * 5;
    const rates: number[] = [cap - rng.int(2, 14) * 5];
    for (let i = 0; i < 4; i++) rates.push((rates[i] as number) + rng.int(-8, 22) * 5);
    const floorSide = rng.bool(0.4);
    // For a floor, the same path mirrored at the strike.
    const path = floorSide ? rates.map((r) => 2 * cap - r) : rates;
    const pay = (r: number) => (floorSide ? over(cap, r) : over(r, cap));
    const four4 = path.slice(0, 4).map(pay);
    const later = path.slice(1).map(pay);
    const tot = four4.reduce((x, y) => x + y, 0);
    const wrong = later.reduce((x, y) => x + y, 0);
    const net = path.slice(0, 4).reduce((x, r) => x + (floorSide ? cap - r : r - cap), 0);
    const money = (bp: number) => (sum * bp) / 20_000;
    if (four4.filter((x) => x > 0).length < 2 || tot === wrong || net <= 0 || net === tot || path.some((r) => r === cap || r < 300)) return null;
    const name = floorSide ? 'floor' : 'cap';
    const who = floorSide ? rng.pick(INVESTORS) : pickBorrower(rng);
    return {
      text: `${who} bought a two-year ${name} at ${bps(cap)} on ${crores(sum)}, with four half-yearly periods. The table shows the reference rate on each setting day. How much does the ${name} pay in all over the two years?`,
      tables: [{ head: ['Day', 'Reference rate'], rows: path.map((r, i) => [i === 0 ? 'Start' : `After ${i * 6} months`, bps(r)]) }],
      conventions: [`${SETS} Payment is made at the end of the period.`, 'A half-year counts as half of a year. The first period is covered too.'],
      hints: ['Which rate counts for the first half-year? And which one for the last?', `Leave out the periods in which the ${name} does not pay.`],
      working: [
        ...four4.map((x, i) => ({ title: `Half-year ${i + 1}`, text: x > 0 ? `${bps(floorSide ? cap : (path[i] as number))} − ${bps(floorSide ? (path[i] as number) : cap)} = ${bps(x)}: ${rupees(money(x))}` : `${bps(path[i] as number)} is ${floorSide ? 'above' : 'below'} ${bps(cap)}: nothing` })),
        { title: 'In all', text: `${rupees(sum)} × ${bps(tot)} ÷ 2 = ${rupees(money(tot))}` },
      ],
      explanation: `The rate after 24 months counts for a period that the ${name} no longer covers.`,
      answer: money(tot),
      errors: keyed(rng, [
        err(money(wrong), 'Took the rate at the end of each period.', 'The rate is set at the start, for the loan as well as for this contract.'),
        err(money(net), `Took off the periods in which the rate was ${floorSide ? 'above' : 'below'} the strike.`, `The buyer has a right and no duty. In these periods the ${name} is simply not used.`),
        err(money(tot) * 2, 'Took a full year for each period.', 'Each period has six months.'),
        err(money(tot + (later[3] as number)), 'Took five periods.', 'The last rate belongs to a period after the end of the contract.'),
        err(money(Math.max(...four4)), 'Took the largest payment only.', 'Each period is looked at on its own.'),
      ], 2),
    };
  }, 12),
  check(q) {
    const isCap = q.prompt.text.includes('two-year cap');
    const k = grab(q, / at ([\d.]+)% on/);
    const r = (q.prompt.tables?.[0]?.rows ?? []).slice(0, 4).map((x) => Number(/[\d.]+/.exec(x[1] ?? '')?.[0]));
    return (grab(q, /on ₹ (\d+) crore/) * CRORE * r.reduce((t, x) => t + Math.max(0, isCap ? x - k : k - x), 0)) / 200;
  },
});

const chance = figureTemplate({
  id: 'R10.worth-of-one-caplet',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const sum = rng.int(2, 12) * 10 * CRORE;
    const cap = rng.int(140, 165) * 5;
    const mid = cap + rng.int(-3, 8) * 5;
    const gap = rng.int(10, 24) * 5;
    const rates = [mid - gap, mid, mid + gap] as const;
    const odds = rng.pick([[25, 50, 25], [30, 40, 30], [20, 50, 30], [30, 50, 20], [20, 60, 20]] as const);
    const d = four(1 / (1 + rng.int(60, 85) / 1000));
    const pays = rates.map((r) => (sum * over(r, cap)) / 20_000);
    const mean = pays.reduce((t, x, i) => t + (x * (odds[i] as number)) / 100, 0);
    const avg = rates.reduce((t, r, i) => t + (r * (odds[i] as number)) / 100, 0);
    const answer = mean * d;
    if (mean === 0 || !firm(answer) || avg === cap) return null;
    return {
      text: `A cap at ${bps(cap)} on ${crores(sum)} has a part for the half-year that begins in six months. The table shows what the reference rate may then be, with chances that have been put right for the price of risk. Payment is made at the end of this half-year, one year from today. The discount factor for one year is ${f4(d)}. What is this part of the cap worth today?`,
      tables: [{ head: ['Reference rate in six months', 'Chance'], rows: rates.map((r, i) => [bps(r), `${odds[i]}%`]) }],
      conventions: ['A half-year counts as half of a year.', TO_RUPEE],
      hints: ['In which cases does the cap pay, and how much?', 'Weight the payments, and not the rates.'],
      working: [
        ...rates.map((r, i) => ({ title: bps(r), text: r > cap ? `${rupees(sum)} × ${bps(r - cap)} ÷ 2 = ${rupees(pays[i] as number)}, with a chance of ${odds[i]}%` : 'No payment' })),
        { title: 'Mean payment', text: rupees(mean) },
        { title: 'Today', text: `${rupees(mean)} × ${f4(d)} = ${rupees(answer)}` },
      ],
      explanation: `The mean of the three rates is ${bps(avg)}. Whoever compares only this mean with ${bps(cap)} misses that the buyer gains in high cases but does not lose in low ones.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(mean, 'Forgot to discount.', 'The payment comes in one year.'),
        err(((sum * Math.abs(avg - cap)) / 20_000) * d, 'Compared the mean rate with the cap.', 'Low rates do not take anything away from the buyer. Weight the payments.'),
        err(answer * 2, 'Took a full year of interest.', 'The period has six months.'),
        err((pays[2] as number) * d, 'Took the highest payment as sure.', `It comes with a chance of ${odds[2]}% only.`),
        err(((pays[0] as number) + (pays[1] as number) + (pays[2] as number)) / 3 * d, 'Took all cases as equally likely.', 'The table gives a chance for each.'),
      ].filter((e) => Math.abs(e.value - answer) > answer * 0.01), 2),
    };
  }, 12),
  check(q) {
    const cap = grab(q, /cap at ([\d.]+)%/);
    const mean = (q.prompt.tables?.[0]?.rows ?? []).reduce((t, r) => t + (Math.max(0, parseFloat(r[0] ?? '') - cap) * parseFloat(r[1] ?? '')) / 100, 0);
    return ((grab(q, /on ₹ (\d+) crore/) * CRORE * mean) / 200) * grab(q, /one year is ([\d.]+\d)\./);
  },
});

// ---------------------------------------------------------------- c4

const costOfLoan = figureTemplate({
  id: 'R10.cost-of-a-loan-with-a-cap',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const cap = rng.int(140, 165) * 5;
    const high = rng.bool(0.6);
    const ref = high ? cap + rng.int(6, 30) * 5 : cap - rng.int(6, 30) * 5;
    const m = rng.int(8, 32) * 5;
    const p = rng.int(4, 12) * 5 + rng.int(0, 4);
    const low = Math.min(ref, cap);
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)} on a loan. It has bought a cap at ${bps(cap)}, whose premium comes to ${bps(p)} a year. The reference rate is ${bps(ref)}. What does the loan cost a year, with cap and premium?`,
      conventions: ['Loan and cap are for the same sum and dates.'],
      hints: ['Does the cap pay at this rate?', 'Which two items come on top in any case?'],
      working: [
        { title: 'Reference rate that is left', text: high ? `${bps(ref)} − (${bps(ref)} − ${bps(cap)}) = ${bps(cap)}` : `${bps(ref)}, as it is below the cap` },
        { title: 'Cost', text: `${bps(low)} + ${bps(m)} + ${bps(p)} = ${bps(low + m + p)}` },
      ],
      explanation: `The highest possible cost is ${bps(cap)} + ${bps(m)} + ${bps(p)} = ${bps(cap + m + p)}. There is no lowest one, as the loan goes on floating below the cap.`,
      answer: (low + m + p) / 100,
      errors: keyed(rng, [
        err((Math.max(ref, cap) + m + p) / 100, 'Let the cap work the wrong way.', high ? 'Above the cap, the seller pays the difference.' : 'Below the cap, the borrower keeps the low rate.'),
        err((low + m) / 100, 'Forgot the premium.', `${bps(p)} a year has been paid for the cap.`),
        err((low + p) / 100, 'Forgot the margin of the lender.', `The lender asks for ${bps(m)} above the reference rate.`),
        err((low + m - p) / 100, 'Took the premium off.', 'The borrower pays it.'),
        err(low / 100, 'Forgot margin and premium.', 'Both come on top.'),
        ...(high ? [err((2 * ref - cap + m + p) / 100, 'Added what the cap pays.', 'The buyer receives this payment, so it lowers the cost.')] : []),
        err((low + m + 2 * p) / 100, 'Counted the premium twice.', `${bps(p)} is the premium for a whole year already.`),
      ], 2),
    };
  },
  check: (q) => Math.min(grab(q, /cap at ([\d.]+)%/), grab(q, /rate is ([\d.]+)%/)) + grab(q, /rate \+ ([\d.]+)%/) + grab(q, /comes to ([\d.]+)%/),
});

const spread = figureTemplate({
  id: 'R10.premium-as-a-yearly-rate',
  conceptId: 'c4',
  difficulty: 'medium',
  format: { ...RATE, dp: 3, text: (n) => `${dec(n, 3)}%`, roundingNote: 'Rates in the options are rounded to three decimal places.' },
  build(rng) {
    const sum = rng.int(3, 16) * 5 * CRORE;
    const years = rng.int(2, 5);
    const n = 2 * years;
    const i = rng.pick([3, 3.5, 4, 4.5, 5]);
    const factor = four(annuity(i, n));
    const prem = Math.round((sum * rng.int(60, 220)) / 1e4 / 1e4) * 1e4;
    const answer = premiumRate(prem, sum, factor, 2);
    return {
      text: `${pickBorrower(rng)} has a loan of ${crores(sum)} with half-yearly interest and buys a cap for its ${years} years. The premium of ${rupees(prem)} is paid at once. Spread it over the ${n} half-years as equal payments at the end of each, at ${dec(i, 1)}% for a half-year. The annuity factor is ${f4(factor)}. By which yearly rate does the premium raise the cost of the loan?`,
      conventions: ['The loan stays at its full size until the end. The yearly rate is twice the rate for a half-year. Round to three decimal places.'],
      hints: ['How large is the equal payment for each half-year?', 'Compare it with the loan. Then go from half-year to year.'],
      working: [
        { title: 'Each half-year', text: `${rupees(prem)} ÷ ${f4(factor)} = ${rupees(prem / factor)}` },
        { title: 'As a rate', text: `${rupees(prem / factor)} ÷ ${rupees(sum)} = ${dec((prem / factor / sum) * 100, 4)}%` },
        { title: 'For a year', text: `${dec((prem / factor / sum) * 100, 4)}% × 2 = ${dec(answer, 3)}%` },
      ],
      explanation: `Dividing by ${years} years would give ${dec((prem / sum / years) * 100, 3)}%. The true figure is higher, as the money is gone on the first day.`,
      answer,
      errors: keyed(rng, [
        err((prem / sum / years) * 100, 'Divided by the number of years.', 'The premium is paid before the years begin, so interest on it has to be counted.'),
        err(answer / 2, 'Stopped at the rate for a half-year.', 'A year has two of them.'),
        err((prem / sum) * 100, 'Took the whole premium for one year.', `It covers ${years} years.`),
        err((prem / factor / sum) * 100 * n * 0.5, 'Multiplied by the number of years.', 'A yearly rate needs two half-years.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.004), 2),
    };
  },
  check: (q) => ((grab(q, /premium of ₹ ([\d,]+\d) is/) / grab(q, /factor is ([\d.]+\d)\./)) * 200) / (grab(q, /loan of ₹ (\d+) crore/) * CRORE),
});

const limit = figureTemplate({
  id: 'R10.rate-from-which-a-cap-pays-off',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const cap = rng.int(140, 165) * 5;
    const m = rng.int(8, 32) * 5;
    const p = rng.int(5, 14) * 5 + rng.int(0, 4);
    if (Math.abs(m - p) < 5) return null;
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)}. A cap at ${bps(cap)} would cost ${bps(p)} a year. Above which reference rate is the loan cheaper with the cap than without it?`,
      conventions: ['Loan and cap are for the same sum and dates.'],
      hints: ['Write down the cost of the loan with and without the cap.', 'The cap has to bring more than its premium.'],
      working: [
        { title: 'Without the cap', text: `rate + ${bps(m)}` },
        { title: 'With the cap', text: `${bps(cap)} + ${bps(m)} + ${bps(p)}, if the rate is above ${bps(cap)}` },
        { title: 'Both equal', text: `rate = ${bps(cap)} + ${bps(p)} = ${bps(cap + p)}` },
      ],
      explanation: `Between ${bps(cap)} and ${bps(cap + p)} the cap pays, but less than it has cost. The margin is due either way and does not matter.`,
      answer: (cap + p) / 100,
      errors: keyed(rng, [
        err(cap / 100, 'Took the rate from which the cap pays.', `There the payment only begins. It must first make up for ${bps(p)}.`),
        err((cap + m + p) / 100, 'Added the margin.', 'The margin is due with and without the cap.'),
        err((cap - p) / 100, 'Took the premium off.', `Below ${bps(cap)} the cap pays nothing at all.`),
        err((cap + m) / 100, 'Took the margin for the premium.', 'The margin goes to the lender, with and without a cap.'),
      ], 2),
    };
  },
  check: (q) => grab(q, /cap at ([\d.]+)%/) + grab(q, /would cost ([\d.]+)%/),
});

export const payTemplates: Template[] = [capPeriod, partCover, floorPeriod, safeYield, row, chance, costOfLoan, spread, limit].map((t) => twoMarks(t as Template));
