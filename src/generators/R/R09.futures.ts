/** R09 templates on futures: short rates with price, tick, contracts and basis (c6, c7), and bonds with their factors (c8). */
import { contractsFor, conversionFactor, costOfDelivery, invoicePrice, priceOfRate, tickWorth } from '@/engine/markets/rateContracts';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import {
  COUNT, CRORE, LAKH, RATE, RUPEES, bps, computedTextTemplate, crores, dec, err, f4, figureTemplate, firm, four, grab, keyed, patiently, pickBorrower, rupees, twoMarks,
} from './R08.shared';

const p2 = (x: number) => toDecimals(x, 2);
const QUOTED = 'The price is 100 less the yearly rate in per cent.';
const plural = (n: number, w = 'month') => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------------------------------------------------------------- c6

const rateInPrice = computedTextTemplate({
  id: 'R09.what-a-futures-price-says',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const bp = rng.int(120, 165) * 5 + rng.int(0, 4);
    const move = rng.int(5, 24) * (rng.bool() ? 1 : -1);
    const p = priceOfRate(bp / 100);
    const now = p + move / 100;
    const say = (rate: number, gain: boolean) => `${bps(rate)}, and the buyer has a ${gain ? 'gain' : 'loss'}`;
    const up = move > 0;
    return {
      text: `A futures contract on a three-month rate was bought at ${p2(p)}. Its price is now ${p2(now)}. Which yearly rate lies in the price of today, and what is the result of the buyer so far?`,
      conventions: [QUOTED],
      hints: ['Take the price from 100.', 'Whoever bought gains if the price has gone up.'],
      working: [
        { title: 'Rate', text: `100 − ${p2(now)} = ${p2(100 - now)}` },
        { title: 'Result', text: `The price has ${up ? 'risen' : 'fallen'} from ${p2(p)} to ${p2(now)}: a ${up ? 'gain' : 'loss'} for the buyer` },
      ],
      explanation: `Price and rate move in opposite ways. The rate has ${up ? 'fallen' : 'risen'} by ${bps(Math.abs(move))}, so the price has ${up ? 'risen' : 'fallen'}.`,
      correct: say(bp - move, up),
      errors: [
        err(say(bp - move, !up), 'Took the move of the rate for the move of the price.', `The rate has ${up ? 'fallen' : 'risen'}, but the price has ${up ? 'risen' : 'fallen'}. The buyer owns the price.`, true),
        err(say(bp + move, up), 'Moved the rate along with the price.', `100 − ${p2(now)} = ${p2(100 - now)}.`),
        err(say(bp, up), 'Gave the rate of the first day.', `The price of today is ${p2(now)}.`),
        err(say(bp + move, !up), 'Moved the rate along with the price and turned the result round.', `100 − ${p2(now)} = ${p2(100 - now)}, and the buyer gains with a rising price.`),
      ],
    };
  },
  check(q) {
    const [was, now] = [grab(q, /bought at ([\d.]+\d)/), grab(q, /now ([\d.]+\d)/)];
    return `${bps(Math.round(10_000 - now * 100))}, and the buyer has a ${now > was ? 'gain' : 'loss'}`;
  },
});

const tick = figureTemplate({
  id: 'R09.worth-of-one-tick',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const size = rng.pick([20, 25, 40, 50, 80, 100, 200, 500]) * LAKH;
    const months = rng.pick([1, 3, 3, 6]);
    const k = rng.pick([1, 5, 10, 20]);
    const answer = tickWorth(size, months) * k;
    if (!Number.isInteger(roundTo(answer, 6)) || answer < 30) return null;
    const label = size >= CRORE ? crores(size) : `₹ ${size / LAKH} lakh`;
    return {
      text: `A futures contract stands for ${label} for ${plural(months)}. Its price is quoted as 100 less the yearly rate. The price moves by ${p2(k / 100)}. What is this worth for one contract?`,
      conventions: ['A month counts as one twelfth of a year.'],
      hints: [`A move of ${p2(k / 100)} is ${bps(k)} a year.`, `The contract covers ${plural(months)}, and not a year.`],
      working: [
        { title: 'For a year', text: `${rupees(size)} × ${bps(k)} = ${rupees((size * k) / 10_000)}` },
        { title: `For ${plural(months)}`, text: `${rupees((size * k) / 10_000)} × ${months} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: 'This sum is booked to the margin accounts of buyer and seller, as a gain of one and a loss of the other.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err((size * k) / 10_000, 'Took a full year.', `The contract covers ${plural(months)}.`),
        err(answer * 10, 'Lost a digit in the percentage.', `${bps(k)} of ${rupees(size)} is ${rupees((size * k) / 10_000)}.`),
        err(answer / 10, 'Added a digit in the percentage.', `${bps(k)} of ${rupees(size)} is ${rupees((size * k) / 10_000)}.`),
        err(months === 1 ? answer * 3 : answer / months, months === 1 ? 'Took three months.' : 'Took one month.', `The contract covers ${plural(months)}.`),
        err(answer / 2, 'Halved the result.', `Divide the yearly figure by ${12 / months}.`),
      ].map((e) => ({ ...e, value: roundTo(e.value, 2) })), 2),
    };
  },
  check(q) {
    const m = /stands for ₹ (\d+) (lakh|crore) for (\d+)/.exec(q.prompt.text);
    return (Number(m?.[1]) * (m?.[2] === 'crore' ? CRORE : LAKH) * grab(q, /moves by ([\d.]+\d)/) * Number(m?.[3])) / 1200;
  },
});

const futuresResult = computedTextTemplate({
  id: 'R09.result-of-a-position-in-rate-futures',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const n = rng.int(3, 24) * 5;
    const size = rng.pick([50, 100, 200]) * LAKH;
    const from = 9_300 - rng.int(0, 120);
    const move = rng.int(12, 65) * (rng.bool() ? 1 : -1);
    const sold = rng.bool();
    const worth = tickWorth(size, 3);
    const v = n * Math.abs(move) * worth;
    const gain = move < 0 === sold;
    const say = (g: boolean, x: number) => `${g ? 'Gain' : 'Loss'} of ${rupees(x)}`;
    const label = size >= CRORE ? crores(size) : `₹ ${size / LAKH} lakh`;
    return {
      text: `${pickBorrower(rng)} ${sold ? 'sells' : 'buys'} ${n} futures contracts on a three-month rate at ${p2(from / 100)}. Each stands for ${label}. It closes the position at ${p2((from + move) / 100)}. What is the result?`,
      conventions: [QUOTED, 'Three months count as a quarter of a year. Leave out costs of dealing.'],
      hints: [`What is a move of 0.01 worth for one contract?`, sold ? 'Whoever sold first gains if the price falls.' : 'Whoever bought first gains if the price rises.'],
      working: [
        { title: 'Worth of 0.01', text: `${rupees(size)} × 0.01% ÷ 4 = ${rupees(worth)}` },
        { title: 'Move', text: `${p2(Math.max(from, from + move) / 100)} − ${p2(Math.min(from, from + move) / 100)} = ${p2(Math.abs(move) / 100)}, or ${Math.abs(move)} steps ${move > 0 ? 'up' : 'down'}` },
        { title: 'Result', text: `${n} × ${Math.abs(move)} × ${rupees(worth)} = ${rupees(v)}, a ${gain ? 'gain' : 'loss'}` },
      ],
      explanation: `The price has ${move > 0 ? 'risen, so the rate has fallen' : 'fallen, so the rate has risen'}. This ${gain ? 'helps' : 'hurts'} the ${sold ? 'seller' : 'buyer'}.`,
      correct: say(gain, v),
      errors: [
        err(say(!gain, v), 'Turned the direction round.', `A ${move > 0 ? 'rise' : 'fall'} of the price is a ${gain ? 'gain' : 'loss'} for the ${sold ? 'seller' : 'buyer'}.`, true),
        err(say(gain, v * 4), 'Took a full year.', 'The contract covers three months.'),
        err(say(!gain, v * 4), 'Turned the direction round and took a full year.', `The contract covers three months, and a ${move > 0 ? 'rise' : 'fall'} of the price ${gain ? 'helps' : 'hurts'} the ${sold ? 'seller' : 'buyer'}.`),
        err(say(gain, Math.abs(move) * worth), 'Reckoned one contract only.', `There are ${n} contracts.`),
      ],
    };
  },
  check(q) {
    const m = /(sells|buys) (\d+) futures .*? at ([\d.]+\d)\. Each stands for ₹ (\d+) (lakh|crore)\. .*? at ([\d.]+\d)\./.exec(q.prompt.text) ?? [];
    const diff = Math.round((Number(m[6]) - Number(m[3])) * 100) * (m[1] === 'sells' ? -1 : 1);
    return `${diff > 0 ? 'Gain' : 'Loss'} of ${rupees((Math.abs(diff) * Number(m[2]) * Number(m[4]) * (m[5] === 'crore' ? CRORE : LAKH)) / 40_000)}`;
  },
});

// ---------------------------------------------------------------- c7

const contracts = computedTextTemplate({
  id: 'R09.contracts-for-a-hedge',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const size = rng.pick([50, 100, 200]) * LAKH;
    const months = rng.pick([2, 4, 5, 6, 6, 9, 12]);
    const sum = rng.int(3, 20) * 3 * CRORE;
    const n = contractsFor(sum, months, size, 3);
    if (!Number.isInteger(n) || n > 600) return null;
    const loan = rng.bool();
    const say = (sell: boolean, k: number) => `${sell ? 'Sell' : 'Buy'} ${k} contracts`;
    const label = size >= CRORE ? crores(size) : `₹ ${size / LAKH} lakh`;
    const bare = sum / size;
    const back = (bare * 3) / months;
    return {
      text: `${pickBorrower(rng)} will ${loan ? 'borrow' : 'place'} ${crores(sum)} for ${plural(months)} next quarter and wants to hedge the rate with futures. A contract stands for ${label} for three months and is quoted as 100 less the rate. What should it do?`,
      conventions: ['The futures rate moves by as much as the rate of the ' + (loan ? 'loan.' : 'deposit.')],
      hints: ['By how much does the interest change if the rate moves by 0.01%? And what does one contract bring?', loan ? 'A rise of the rate must bring a gain on the contracts.' : 'A fall of the rate must bring a gain on the contracts.'],
      working: [
        { title: 'For the sum', text: `${rupees(sum)} ÷ ${rupees(size)} = ${bare}` },
        { title: 'For the time', text: `${plural(months)} ÷ 3 months = ${roundTo(months / 3, 4)}` },
        { title: 'Contracts', text: `${rupees(sum)} × ${months} ÷ (${rupees(size)} × 3) = ${n}` },
        { title: 'Side', text: loan ? 'If rates rise, the price falls. Whoever sold gains' : 'If rates fall, the price rises. Whoever bought gains' },
      ],
      explanation: `A move of 0.01% changes the interest by ${rupees((sum * months) / 120_000)} and the ${n} contracts by the same sum, the other way.`,
      correct: say(loan, n),
      errors: [
        err(say(!loan, n), 'Took the wrong side.', loan ? 'A borrower fears a rise of the rate, which is a fall of the price.' : 'Whoever places money fears a fall of the rate, which is a rise of the price.', true),
        err(say(loan, bare), 'Matched the sum and forgot the time.', `The ${loan ? 'loan' : 'deposit'} runs for ${plural(months)}, a contract covers three.`),
        err(say(!loan, bare), 'Took the wrong side and forgot the time.', `${loan ? 'A borrower sells' : 'A depositor buys'}, and the number has to fit the time as well.`),
        ...(Number.isInteger(back) && back !== bare ? [err(say(loan, back), 'Turned the ratio of the times round.', `Over ${plural(months)} a move of the rate costs ${months > 3 ? 'more' : 'less'} than over three.`)] : []),
      ],
    };
  },
  check(q) {
    const loan = q.prompt.text.includes(' will borrow ');
    const m = /stands for ₹ (\d+) (lakh|crore)/.exec(q.prompt.text);
    return `${loan ? 'Sell' : 'Buy'} ${(grab(q, /₹ (\d+) crore for/) * CRORE * grab(q, /for (\d+) months next/)) / (3 * Number(m?.[1]) * (m?.[2] === 'crore' ? CRORE : LAKH))} contracts`;
  },
});

const costWithBasis = figureTemplate({
  id: 'R09.cost-of-a-loan-hedged-with-futures',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RATE,
  build(rng) {
    const ref0 = rng.int(130, 155) * 5;
    const b0 = rng.int(2, 8) * 5 * (rng.bool() ? 1 : -1);
    const b1 = rng.int(1, 6) * 5 * (rng.bool() ? 1 : -1);
    const ref1 = ref0 + rng.int(8, 26) * 5 * (rng.bool() ? 1 : -1);
    const [p0, p1] = [10_000 - ref0 - b0, 10_000 - ref1 - b1];
    const m = rng.int(6, 24) * 5;
    const gain = p0 - p1;
    if (b0 === b1 || Math.abs(gain) < 15 || p0 === p1) return null;
    const answer = ref1 + m - gain;
    return {
      text: `${pickBorrower(rng)} will soon take a loan at the reference rate + ${bps(m)}. It hedges the full loan by selling futures at ${p2(p0 / 100)}, while the reference rate stands at ${bps(ref0)}. On the day of the loan the reference rate is ${bps(ref1)}, and the futures are closed at ${p2(p1 / 100)}. What does the loan cost a year, with the result of the futures?`,
      conventions: [QUOTED, 'The contracts fit the loan in sum and time. Leave out interest on the result of the futures.'],
      hints: ['What does the lender get?', 'By how many percentage points a year did the price move, and for whom?'],
      working: [
        { title: 'Loan', text: `${bps(ref1)} + ${bps(m)} = ${bps(ref1 + m)}` },
        { title: 'Futures', text: `Sold at ${p2(p0 / 100)}, bought back at ${p2(p1 / 100)}: ${gain > 0 ? 'a gain' : 'a loss'} of ${bps(Math.abs(gain))} a year` },
        { title: 'Cost', text: `${bps(ref1 + m)} ${gain > 0 ? '−' : '+'} ${bps(Math.abs(gain))} = ${bps(answer)}` },
      ],
      explanation: `The rate in the futures price was ${bps(10_000 - p0)} on the first day, so the aim was ${bps(10_000 - p0 + m)}. The rest of the difference is the basis on the last day: reference rate ${bps(ref1)} against ${bps(10_000 - p1)} in the futures price.`,
      answer: answer / 100,
      errors: keyed(rng, [
        err((10_000 - p0 + m) / 100, 'Gave the rate that was aimed at.', 'It is reached only if the reference rate and the rate in the futures price are equal on the last day.'),
        err((ref1 + m) / 100, 'Left out the futures.', `They brought a ${gain > 0 ? 'gain' : 'loss'} of ${bps(Math.abs(gain))}.`),
        err((ref1 + m + gain) / 100, 'Turned the result of the futures round.', `Sold at ${p2(p0 / 100)} and bought back at ${p2(p1 / 100)} is a ${gain > 0 ? 'gain' : 'loss'}.`),
        err((ref0 + m) / 100, 'Took the reference rate of the first day.', 'A hedge with futures aims at the rate in the futures price, and not at the rate of today.'),
        err((ref1 - gain) / 100, 'Forgot the margin of the lender.', `${bps(m)} has to be paid on top.`),
      ], 2),
    };
  },
  check: (q) => grab(q, /reference rate is ([\d.]+)%/) + grab(q, /rate \+ ([\d.]+)%/) - (grab(q, /futures at ([\d.]+\d),/) - grab(q, /closed at ([\d.]+\d)\./)),
});

// ---------------------------------------------------------------- c8

const invoice = figureTemplate({
  id: 'R09.what-the-buyer-pays-for-a-delivered-bond',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const face = rng.pick([20, 50, 100, 200]) * LAKH;
    const fut = 9_600 + rng.int(0, 160) * 5;
    const cf = 9_000 + rng.int(20, 180) * 10 + rng.int(0, 9);
    const coupon = rng.int(120, 170) * 5;
    const months = rng.int(1, 5);
    const acc = roundTo((coupon * months) / 1200, 2);
    if (Math.abs((coupon * months) / 1200 - acc) > 1e-9) return null;
    const per = invoicePrice(fut / 100, cf / 10_000, acc);
    const answer = (face * per) / 100;
    if (!Number.isInteger(roundTo(answer, 4)) || Math.abs(cf - 10_000) < 150) return null;
    const of = (x: number) => (face * x) / 100;
    const label = face >= CRORE ? crores(face) : `₹ ${face / LAKH} lakh`;
    return {
      text: `A futures contract on Government bonds ends at a settlement price of ${p2(fut / 100)} for ₹ 100 of face value. The seller delivers bonds with a face value of ${label}. These bonds pay ${bps(coupon)} a year, and their conversion factor is ${f4(cf / 10_000)}. The last coupon was paid ${plural(months)} ago. What does the buyer pay?`,
      conventions: ['A month counts as one twelfth of a year. Prices are given without accrued interest.'],
      hints: ['The futures price is for a bond with the notional coupon. What makes other bonds comparable?', 'To whom does the coupon since the last payment day belong?'],
      working: [
        { title: 'Price with the factor', text: `${p2(fut / 100)} × ${f4(cf / 10_000)} = ${dec((fut * cf) / 1e6, 6)}` },
        { title: 'Accrued interest', text: `${p2(coupon / 100)} × ${months} ÷ 12 = ${p2(acc)}` },
        { title: 'Payment', text: `(${dec((fut * cf) / 1e6, 6)} + ${p2(acc)}) × ${rupees(face)} ÷ 100 = ${rupees(answer)}` },
      ],
      explanation: 'The buyer will receive the next coupon in full, and so pays the seller for the time up to delivery.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(of((fut * cf) / 1e6), 'Left out the accrued interest.', `The seller held the bond for ${plural(months)} since the last coupon.`),
        err(of(fut / 100 + acc), 'Left out the conversion factor.', `This bond is worth ${f4(cf / 10_000)} times the notional bond.`),
        err(of(fut / 100 / (cf / 10_000) + acc), 'Divided by the conversion factor.', 'The futures price is multiplied by it.'),
        err(of(per - 2 * acc), 'Took the accrued interest off.', 'It belongs to the seller, so the buyer pays it on top.'),
        err(of((fut * cf) / 1e6 + coupon / 200), 'Added a full half-yearly coupon.', `Only ${plural(months)} have passed.`),
      ].map((e) => ({ ...e, value: roundTo(e.value, 2) })), 2),
    };
  }, 12),
  check(q) {
    const m = /value of ₹ (\d+) (lakh|crore)\. These/.exec(q.prompt.text);
    const face = Number(m?.[1]) * (m?.[2] === 'crore' ? CRORE : LAKH);
    return (face * (grab(q, /price of ([\d.]+\d) for/) * grab(q, /factor is ([\d.]+\d)\./) + (grab(q, /pay ([\d.]+)% a year/) * grab(q, /paid (\d) month/)) / 12)) / 100;
  },
});

const cheapest = computedTextTemplate({
  id: 'R09.cheapest-bond-to-deliver',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const fut = 9_700 + rng.int(0, 120) * 5;
    const coupons = rng.shuffle([600, 625, 650, 675, 700, 725, 750, 775, 800]).slice(0, 4).sort((x, y) => x - y);
    const yearsLeft = rng.int(7, 12);
    const rows = coupons.map((c, i) => {
      const cf = four(conversionFactor(c / 100, 7, 2 * yearsLeft + i));
      const cost = rng.int(4, 90) / 100;
      return { name: `Bond ${'ABCD'.charAt(i)}`, c, cf, price: roundTo((fut / 100) * cf + cost, 2) };
    });
    const costs = rows.map((r) => costOfDelivery(r.price, fut / 100, r.cf));
    const order = [0, 1, 2, 3].sort((x, y) => (costs[x] as number) - (costs[y] as number)) as [number, number, number, number];
    const c = (i: number) => costs[order[i] as number] as number;
    if (c(1) - c(0) < 0.05 || c(2) - c(1) < 0.05 || c(0) < 0.03 || costs.some((x) => !firm(x * 100, 0.06))) return null;
    const lowPrice = [0, 1, 2, 3].reduce((x, y) => ((rows[y]?.price as number) < (rows[x]?.price as number) ? y : x));
    const topFactor = [0, 1, 2, 3].reduce((x, y) => ((rows[y]?.cf as number) > (rows[x]?.cf as number) ? y : x));
    const best = order[0];
    if (lowPrice === best && rng.bool(0.6)) return null;
    const say = (i: number) => `${rows[i]?.name}, at a cost of ₹ ${p2(costs[i] as number)}`;
    return {
      text: `The seller of a futures contract on Government bonds may deliver one of four bonds. The settlement price of the futures is ${p2(fut / 100)}. Which bond is the cheapest to deliver, and what does delivery cost the seller for ₹ 100 of face value?`,
      tables: [{ head: ['Bond', 'Coupon', 'Price (₹)', 'Conversion factor'], rows: rows.map((r) => [r.name, bps(r.c), p2(r.price), f4(r.cf)]) }],
      conventions: ['Prices are without accrued interest. The buyer refunds it, so it can be left out. Round to paise.'],
      hints: ['The seller has to buy the bond in the market. What does the buyer of the futures pay for it?', 'Cost = price − futures price × conversion factor.'],
      working: rows.map((r, i) => ({ title: r.name, text: `${p2(r.price)} − ${p2(fut / 100)} × ${f4(r.cf)} = ${p2(costs[i] as number)}` })),
      explanation: `${rows[best]?.name} costs the seller least. A low price alone does not decide, as a bond with a small factor also brings less.`,
      correct: say(best),
      errors: [
        err(say(order[1]), 'Picked the second cheapest.', `${rows[best]?.name} costs ₹ ${p2(c(0))}.`, true),
        err(say(order[2]), 'Picked a dearer bond.', `${rows[best]?.name} costs ₹ ${p2(c(0))}.`),
        err(say(order[3]), lowPrice === order[3] ? 'Picked the bond with the lowest price.' : topFactor === order[3] ? 'Picked the bond with the highest factor.' : 'Picked the dearest bond.', 'Take what the buyer pays off the market price of each bond, and compare.'),
      ],
    };
  },
  check(q) {
    const F = grab(q, /futures is ([\d.]+\d)\./);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0], cost: Number(r[2]) - F * Number(r[3]) })).sort((x, y) => x.cost - y.cost);
    return `${rows[0]?.name}, at a cost of ₹ ${p2(rows[0]?.cost as number)}`;
  },
});

const factor = figureTemplate({
  id: 'R09.conversion-factor-of-a-bond',
  conceptId: 'c8',
  difficulty: 'medium',
  format: { dp: 4, text: (n) => toDecimals(n, 4), roundingNote: 'Figures in the options are rounded to four decimal places.' },
  build(rng) {
    const base = rng.pick([6, 7, 8]);
    const years = rng.int(5, 12);
    const n = 2 * years;
    const c = base * 100 + rng.pick([-150, -125, -100, -75, 75, 100, 125, 150]);
    const v = roundTo((1 + base / 200) ** -n, 4);
    const ann = roundTo((1 - (1 + base / 200) ** -n) / (base / 200), 4);
    const answer = (c / 20_000) * ann + v;
    return {
      text: `Futures on Government bonds are made for a notional bond that yields ${base}% a year. One of the bonds that may be delivered pays ${bps(c)} a year in two half-yearly parts and has exactly ${years} years to run. What is its conversion factor?`,
      tables: [{ caption: `At ${base / 2}% for each half-year, ${n} half-years`, head: ['Annuity factor', 'Discount factor of the last payment'], rows: [[f4(ann), f4(v)]] }],
      conventions: [`The factor is the worth of one rupee of face value at a yield of ${base}% a year, compounded half-yearly.`, 'Round to four decimal places.'],
      hints: ['Treat ₹ 1 of face value as a small bond.', 'The coupon comes in halves, and the annuity factor is for half-years.'],
      working: [
        { title: 'Half-yearly coupon on ₹ 1', text: `${bps(c)} ÷ 2 = ${dec(c / 20_000, 6)}` },
        { title: 'Factor', text: `${dec(c / 20_000, 6)} × ${f4(ann)} + ${f4(v)} = ${f4(answer)}` },
      ],
      explanation: `The coupon is ${c > base * 100 ? 'above' : 'below'} the notional yield, so the factor is ${c > base * 100 ? 'above' : 'below'} 1.`,
      answer,
      errors: keyed(rng, [
        err((c / 10_000) * ann + v, 'Took the coupon of a full year for each half-year.', `Each payment is ${dec(c / 200, 3)}% of the face value.`),
        err((c / 20_000) * ann, 'Forgot the repayment.', `The face value comes back at the end and is worth ${f4(v)}.`),
        err(c / (base * 100), 'Divided the coupon by the notional yield.', 'The factor is a present value, and the repayment is the same for all bonds.'),
        err(2 - answer, 'Moved the factor to the other side of 1.', `A coupon ${c > base * 100 ? 'above' : 'below'} the notional yield makes the bond worth ${c > base * 100 ? 'more' : 'less'} than its face value.`),
      ], 2),
    };
  },
  check(q) {
    const r = q.prompt.tables?.[0]?.rows[0] ?? [];
    return (grab(q, /pays ([\d.]+)% a year/) / 200) * Number(r[0]) + Number(r[1]);
  },
});

const bondHedge = figureTemplate({
  id: 'R09.contracts-to-protect-a-stock-of-bonds',
  conceptId: 'c8',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const lot = rng.pick([2, 5, 10, 20]) * LAKH;
    const cf = rng.pick([80, 85, 90, 95, 105, 110, 115, 120, 125]) / 100;
    const n = rng.int(12, 160) * 5;
    const face = (n * lot) / cf;
    if (!Number.isInteger(roundTo((face / lot) * 100, 6)) || !Number.isInteger(roundTo(face / LAKH, 6)) || face / LAKH < 100 || face / LAKH > 12_000) return null;
    const label = roundTo(face / CRORE, 2);
    return {
      text: `${rng.pick(['An insurer', 'A bank', 'A provident fund', 'A dealer in bonds'] as const)} holds Government bonds with a face value of ₹ ${label.toLocaleString('en-IN')} crore. They are the cheapest to deliver under a futures contract, with a conversion factor of ${p2(cf)}. One contract stands for bonds with a face value of ₹ ${lot / LAKH} lakh. How many contracts must be sold to protect the bonds?`,
      conventions: ['The price of the bonds moves by conversion factor × move of the futures price.'],
      hints: ['How many contracts would fit the face value alone?', `If the futures price falls by ₹ 1, the bonds fall by ₹ ${p2(cf)}.`],
      working: [
        { title: 'By face value', text: `${rupees(face)} ÷ ${rupees(lot)} = ${roundTo(face / lot, 2)}` },
        { title: 'With the factor', text: `${roundTo(face / lot, 2)} × ${p2(cf)} = ${n}` },
      ],
      explanation: `The bonds move ${cf > 1 ? 'more' : 'less'} than the futures price, so ${cf > 1 ? 'more' : 'fewer'} contracts are needed than the face value suggests.`,
      answer: n,
      errors: keyed(rng, [
        err(face / lot, 'Left out the conversion factor.', `The bonds move ${p2(cf)} times as much as the futures price.`),
        err(face / lot / cf, 'Divided by the conversion factor.', `The bonds move ${cf > 1 ? 'more' : 'less'} than the futures price, so ${cf > 1 ? 'more' : 'fewer'} contracts are needed.`),
        err((face / lot) * (2 - cf), 'Moved the factor to the other side of 1.', 'Multiply by the factor itself.'),
        err((face / lot) * cf * 2, 'Counted the bonds twice.', 'Only the bonds that are held have to be protected.'),
        err(((face / lot) * cf) / 2, 'Protected half of the bonds.', 'All bonds are to be protected.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })), 2),
    };
  },
  check(q) {
    return (grab(q, /value of ₹ ([\d.,]*\d) crore/) * CRORE * grab(q, /factor of ([\d.]+\d)\./)) / (grab(q, /value of ₹ (\d+) lakh/) * LAKH);
  },
});

export const futuresTemplates: Template[] = [rateInPrice, tick, futuresResult, contracts, costWithBasis, invoice, cheapest, factor, bondHedge].map((t) => twoMarks(t as Template));
