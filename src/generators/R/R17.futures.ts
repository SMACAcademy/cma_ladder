/** R17 figure templates on currency futures: ticks, the margin account, side and number of contracts, the result of a hedge, the last basis, a sum that does not fit (c1, c2, c3). */
import { contractsFor, futuresGain, withFutures } from '@/engine/markets/currencyHedge';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  DEALT, HALF_PER_CENT, NO_FEES, PER_UNIT, RATE4, RUPEES, aOne, computedTextTemplate, err, evenly, fc, fineTemplate, grab, inr, keyed, onTick, patiently, pickTrader, plain, r4, rs4, spotRate, twoMarks, whole,
} from './R17.shared';

/** Futures price today: a little above spot. */
const futureOf = (rng: Rng, spot: number): number => onTick(spot * (1 + rng.int(4, 16) / 1000));
const rs = (x: number): string => (x < 0 ? `−${inr(-x)}` : inr(x));

// ---------------------------------------------------------------- c1

const tick = fineTemplate({
  id: 'R17.gain-in-ticks',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const [c, lots, size, bought] = [rng.pick(DEALT), rng.int(4, 60), 1000, rng.bool()];
    const step = 0.0025;
    const from = futureOf(rng, spotRate(rng, c));
    const n = rng.int(20, 360);
    const to = onTick(from + (bought ? 1 : -1) * n * step);
    const answer = lots * size * step * n;
    if (!whole(answer)) return null;
    return {
      text: `A dealer ${bought ? 'buys' : 'sells'} ${lots} futures on ${c.many} at ${rs4(from)} and closes them at ${rs4(to)}. One contract is for ${fc(c, size)}, and the smallest step of the price is ₹ ${step}. What does the dealer gain?`,
      conventions: [`${PER_UNIT(c)} ${NO_FEES}`],
      hints: ['How many steps has the price moved?', 'What is one step worth on one contract?'],
      working: [
        { title: 'Steps', text: `(${r4(Math.max(from, to))} − ${r4(Math.min(from, to))}) ÷ ${step} = ${n}` },
        { title: 'Worth of a step', text: `${plain(size)} × ${step} = ₹ 2.50 on one contract` },
        { title: 'Gain', text: `${n} × 2.50 × ${lots} = ${inr(answer)}` },
      ],
      explanation: `The price has ${bought ? 'risen, which is good for a buyer' : 'fallen, which is good for a seller'}. The smallest step is called a tick.`,
      answer,
      errors: keyed(rng, [
        err(answer / lots, 'Worked out one contract only.', `The dealer has ${lots} of them.`),
        err(n * lots, 'Took a tick for one rupee.', 'On one contract, a tick is worth ₹ 2.50.'),
        err(n * lots * 25, 'Took ₹ 25 for the worth of a tick.', `${plain(size)} × ₹ ${step} = ₹ 2.50.`),
        err(answer * 2, 'Counted purchase and sale.', 'The gain is the difference between the two prices, once.'),
        err(answer * 1.25, 'Took a wider step.', `The smallest step is ₹ ${step}.`),
      ], 3),
    };
  }, 40),
  check(q) {
    const [a, b] = [grab(q, /at ₹ ([\d.]+\d) and/), grab(q, /closes them at ₹ ([\d.]+\d)/)];
    return Math.round(Math.abs(b - a) * grab(q, /(?:buys|sells) (\d+) futures/) * grab(q, /contract is for \D+([\d,]+\d),/));
  },
});

const margin = fineTemplate({
  id: 'R17.margin-account-after-some-days',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const [c, lots, bought] = [rng.pick(DEALT), rng.int(20, 90), rng.bool()];
    const units = lots * 1000;
    const from = futureOf(rng, spotRate(rng, c));
    const path: number[] = [];
    for (let i = 0; i < 3; i++) path.push(onTick((path[i - 1] ?? from) + rng.int(-70, 70) * 0.01));
    const [d1, d2, d3] = path as [number, number, number];
    const first = Math.round((units * from * 0.03) / 1000) * 1000;
    const floor = Math.round((first * 0.8) / 1000) * 1000;
    const g = (a: number, b: number) => futuresGain(bought, units, a, b);
    let [bal, call] = [first, 0];
    let prev = from;
    const rows: string[][] = [];
    for (const [i, p] of path.entries()) {
      const move = Math.round(g(prev, p));
      bal += move;
      const top = bal < floor ? first - bal : 0;
      rows.push([String(i + 1), r4(p), rs(move), rs(bal), top > 0 ? inr(top) : '—']);
      if (i < 2 && top > 0) { call += top; bal = first; }
      prev = p;
    }
    // Exactly one demand for money, on the first or second day, and none on the last one.
    if (call === 0 || rows.filter((r) => r[4] !== '—').length !== 1 || rows[2]?.[4] !== '—' || [d1, d2, d3].some((p) => !whole(units * p)) || bal <= 0) return null;
    const total = Math.round(g(from, d3));
    return {
      text: `A firm ${bought ? 'buys' : 'sells'} ${lots} futures of ${fc(c, 1000)} each at ${rs4(from)}. It pays in a margin of ${inr(first)}. Whenever the account falls below ${inr(floor)} at the end of a day, it must be filled up to the first sum at once. The prices at the end of the next three days are ${rs4(d1)}, ${rs4(d2)} and ${rs4(d3)}. What stands in the account at the end of the third day, after its settlement?`,
      conventions: [`${PER_UNIT(c)} ${NO_FEES} Gains stay in the account.`],
      hints: ['Settle day by day. Each day starts from the price of the evening before.', 'Look at the limit each evening.'],
      working: [{ title: 'Day by day', text: rows.map((r) => `Day ${r[0]}: ${r[2]}, account ${r[3]}${r[4] === '—' ? '' : `, paid in ${r[4]}`}`).join('. ') }],
      explanation: `Over the three days, the futures have brought ${rs(total)}. The account also holds the ${inr(call)} that had to be paid in on the way. A hedge must be able to bear such calls for cash.`,
      answer: bal,
      errors: keyed(rng, [
        err(first + total, 'Left out the money that was paid in.', `The account was filled up by ${inr(call)}.`),
        err(first - total + call, 'Turned gains and losses round.', `The firm has ${bought ? 'bought and gains when the price rises' : 'sold and gains when the price falls'}.`),
        err(first + Math.round(g(d2, d3)), 'Counted the last day only.', 'The account carries on from the evening before.'),
        err(first, 'Gave the first margin.', 'Gains and losses of each day move the account.'),
        err(floor + total + call, 'Started from the limit.', 'The account starts with the full margin.'),
      ], 3),
    };
  }, 200),
  check(q) {
    const t = q.prompt.text;
    const [lots, from, first, floor] = [grab(q, /(?:buys|sells) (\d+) futures/), grab(q, /each at ₹ ([\d.]+\d)/), grab(q, /margin of ₹ ([\d,]+\d)/), grab(q, /falls below ₹ ([\d,]+\d)/)];
    const k = (/firm buys/.test(t) ? 1 : -1) * lots * 1000;
    const days = [...(t.split('three days are')[1] as string).matchAll(/₹ ([\d.]+\d)/g)].map((m) => Number(m[1]));
    let [b, p] = [first, from];
    for (const d of days) { b += k * (d - p); if (b < floor - 0.5) b = first; p = d; }
    return Math.round(b);
  },
});

// ---------------------------------------------------------------- c2

const number = computedTextTemplate({
  id: 'R17.side-and-number-of-contracts',
  conceptId: 'c2',
  difficulty: 'easy',
  build: patiently((rng) => {
    const [t, c, pay] = [pickTrader(rng), rng.pick(DEALT), rng.bool()];
    const size = rng.pick([1000, 5000, 10_000]);
    const k = rng.int(8, 90);
    const rest = rng.int(1, 9) * (size / 10);
    const amount = k * size + rest;
    if (rest * 2 === size) return null;
    const n = contractsFor(amount, size);
    const wrong = n === k ? k + 1 : k;
    const [good, bad] = pay ? ['Buy', 'Sell'] : ['Sell', 'Buy'];
    return {
      text: `${t.firm} will ${pay ? 'pay' : 'receive'} ${fc(c, amount)} for ${pay ? t.buys : t.sells} in two months. One futures contract is for ${fc(c, size)}. How does the firm cover the sum as closely as it can?`,
      conventions: ['Only whole contracts can be dealt. The futures price moves just like the spot rate.'],
      hints: [`Does the firm fear a rise or a fall of the ${c.one}?`],
      working: [
        { title: 'Number', text: `${plain(amount)} ÷ ${plain(size)} = ${toDecimals(amount / size, 1)}, so ${n}` },
        { title: 'Side', text: `The firm ${pay ? `has to pay ${c.many}: buy` : `gets ${c.many}: sell`}` },
      ],
      explanation: `${n} contracts cover ${fc(c, n * size)}. ${n * size > amount ? `This is ${fc(c, n * size - amount)} too much` : `${fc(c, amount - n * size)} stays open`}, the smallest gap that is possible.`,
      correct: `${good} ${n} contracts`,
      errors: [
        err(`${bad} ${n} contracts`, 'Chose the wrong side.', pay ? `A payer fears a dearer ${c.one}. Bought futures gain then.` : `A receiver fears a cheaper ${c.one}. Sold futures gain then.`, true),
        err(`${good} ${wrong} contracts`, wrong > n ? 'Rounded up in any case.' : 'Rounded down in any case.', `${fc(c, Math.abs(wrong * size - amount))} would be ${wrong > n ? 'covered too much' : 'left without cover'}, a wider gap than with ${n} contracts.`),
        err(`${bad} ${wrong} contracts`, 'Chose the wrong side and rounded the wrong way.', 'Look at the danger first, then at the closest number.'),
      ],
    };
  }, 40),
  check(q) {
    const n = Math.round(grab(q, /(?:pay|receive) \D+([\d,]+\d) for/) / grab(q, /contract is for \D+([\d,]+\d)\./));
    return `${/will pay/.test(q.prompt.text) ? 'Buy' : 'Sell'} ${n} contracts`;
  },
});

const margins = fineTemplate({
  id: 'R17.margin-for-the-covering-contracts',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const [t, c, pay] = [pickTrader(rng), rng.pick(DEALT), rng.bool()];
    const size = rng.pick([1000, 2000, 5000]);
    const share = rng.pick([50, 60, 75, 80, 100]);
    const amount = rng.int(16, 90) * 10_000;
    const n = (amount * share) / 100 / size;
    const price = futureOf(rng, spotRate(rng, c));
    const pc = rng.pick([2, 2.5, 3, 4, 5]);
    if (!Number.isInteger(n)) return null;
    const answer = (n * size * price * pc) / 100;
    if (!whole(answer)) return null;
    return {
      text: `${t.firm} will ${pay ? 'pay' : 'receive'} ${fc(c, amount)} in three months. The board wants ${share === 100 ? 'the whole sum' : `${share}% of it`} covered with futures of ${fc(c, size)} each. The futures price is ${rs4(price)}, and the exchange asks for a margin of ${pc}% of the value of the contracts. Which margin has to be paid in?`,
      conventions: [PER_UNIT(c)],
      hints: ['How many contracts are needed?', 'What are they worth at the futures price?'],
      working: [
        { title: 'Contracts', text: `${plain(amount)}${share === 100 ? '' : ` × ${share}%`} ÷ ${plain(size)} = ${n}` },
        { title: 'Value', text: `${n} × ${plain(size)} × ${r4(price)} = ${inr(n * size * price)}` },
        { title: 'Margin', text: `× ${pc}% = ${inr(answer)}` },
      ],
      explanation: `The margin is a security and no price: it is paid back when the position is closed, plus gains or less losses. ${pay ? 'Buyers' : 'Sellers'} and ${pay ? 'sellers' : 'buyers'} pay it alike.`,
      answer,
      errors: keyed(rng, [
        err((amount * price * pc) / 100, 'Covered the whole sum.', `The board wants ${share}% of it.`),
        err((answer * share) / 100, 'Took the share twice.', `The ${n} contracts contain the share already.`),
        err(answer / n, 'Gave the margin of one contract.', `There are ${n} of them.`),
        err(n * size * price - answer, 'Gave the rest of the value.', 'Only the margin has to be paid in.'),
        err((answer * (100 + pc)) / 100, 'Added the margin rate twice.', 'The rate is taken once, of the value.'),
        err((n * size * (price * 0.9) * pc) / 100, 'Used a price that is not given.', `The futures price is ${rs4(price)}.`),
      ], 3),
    };
  }, 80),
  check(q) {
    const share = /the whole sum/.test(q.prompt.text) ? 100 : grab(q, /wants (\d+)% of it/);
    return Math.round((((grab(q, /(?:pay|receive) \D+([\d,]+\d) in/) * share) / 100) * grab(q, /price is ₹ ([\d.]+\d)/) * grab(q, /margin of ([\d.]+)%/)) / 100);
  },
});

// ---------------------------------------------------------------- c3

const hedged = fineTemplate({
  id: 'R17.rupees-after-a-hedge-with-futures',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  apart: 400,
  build: evenly((rng, up) => {
    const [t, c, pay] = [pickTrader(rng), rng.pick(DEALT), rng.bool()];
    const s0 = spotRate(rng, c);
    const f0 = futureOf(rng, s0);
    const s1 = onTick(s0 * (1 + ((up ? 1 : -1) * rng.int(12, 60)) / 1000));
    const f1 = onTick(s1 * (1 + rng.int(1, 5) / 1000));
    const lots = rng.int(30, 400);
    const n = lots * 1000;
    const side = pay ? 'pay' : 'receive';
    const answer = withFutures(side, n, n, s1, f0, f1);
    const g = futuresGain(pay, n, f0, f1);
    if (!whole(answer, g, n * s1) || Math.abs(g) < 5_000) return null;
    return {
      text: `${t.firm} will ${pay ? 'pay' : 'receive'} ${fc(c, n)} in two months. It ${pay ? 'buys' : 'sells'} ${lots} futures of ${fc(c, 1000)} each at ${rs4(f0)}. On the day of payment, it closes them at ${rs4(f1)} and ${pay ? 'buys' : 'sells'} the ${c.many} at the spot rate of ${rs4(s1)}. How many rupees does the firm ${pay ? 'pay' : 'get'}, with the result of the futures counted in?`,
      conventions: [`${PER_UNIT(c)} ${NO_FEES}`],
      hints: ['Work out the two parts on their own: the spot deal and the futures.'],
      working: [
        { title: 'Spot deal', text: `${plain(n)} × ${r4(s1)} = ${inr(n * s1)}` },
        { title: 'Futures', text: `${plain(n)} × (${pay ? `${r4(f1)} − ${r4(f0)}` : `${r4(f0)} − ${r4(f1)}`}) = ${rs(g)}` },
        { title: 'Together', text: `${inr(n * s1)} ${(pay ? -g : g) >= 0 ? '+' : '−'} ${plain(Math.abs(g))} = ${inr(answer)}` },
      ],
      explanation: `This is ${rs4(answer / n)} for ${aOne(c)}: the first futures price of ${r4(f0)} less the gap of ${r4(f1 - s1)} between futures and spot at the end. Without cover, it would have been ${rs4(s1)}.`,
      answer,
      errors: keyed(rng, [
        err(n * s1 - (pay ? -g : g), `Counted the ${g > 0 ? 'gain' : 'loss'} on the futures the wrong way.`, `${pay ? 'Bought' : 'Sold'} futures ${g > 0 ? 'gain' : 'lose'} when the price ${f1 > f0 ? 'rises' : 'falls'}.`),
        err(n * s1, 'Left out the futures.', `They brought ${rs(g)}.`),
        err(n * f0, 'Took the first futures price for the result.', 'This would be right only if futures and spot met on the day of payment.'),
        err(n * s0, 'Took the spot rate of the first day.', 'A futures hedge does not fix this rate.'),
        err(n * f1, 'Took the last futures price.', `The ${c.many} are dealt at the spot rate.`),
      ].filter((e) => e.value !== n * s0), 3),
    };
  }, 60),
  check(q) {
    const [n, f0, f1, s1] = [grab(q, /(?:pay|receive) \D+([\d,]+\d) in two/), grab(q, /each at ₹ ([\d.]+\d)/), grab(q, /closes them at ₹ ([\d.]+\d)/), grab(q, /spot rate of ₹ ([\d.]+\d)/)];
    return Math.round(n * (s1 + f0 - f1));
  },
});

const effective = fineTemplate({
  id: 'R17.rate-that-a-futures-hedge-gives',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: 0.02,
  build: patiently((rng) => {
    const [t, c, pay] = [pickTrader(rng), rng.pick(DEALT), rng.bool()];
    const s0 = spotRate(rng, c);
    const f0 = futureOf(rng, s0);
    const basis = rng.int(4, 50) * 0.01;
    const s1 = onTick(s0 * (1 + ((rng.bool() ? 1 : -1) * rng.int(10, 60)) / 1000));
    const f1 = onTick(s1 + basis);
    const answer = f0 - basis;
    return {
      format: RATE4(c.sign),
      text: `${t.firm} covers a ${pay ? 'payment' : 'receipt'} in ${c.many} with futures at ${rs4(f0)}, when the spot rate is ${rs4(s0)}. On the day of payment, spot is ${rs4(s1)} and the futures price ${rs4(f1)}. The futures cover the whole sum. Which rate does the firm reach in the end?`,
      conventions: [`${PER_UNIT(c)} ${NO_FEES}`],
      hints: ['The futures fix everything but the gap between spot and futures on the last day.'],
      working: [
        { title: 'Last basis', text: `${r4(f1)} − ${r4(s1)} = ${r4(basis)}` },
        { title: 'Rate', text: `${r4(f0)} − ${r4(basis)} = ${rs4(answer)}` },
        { title: 'Check', text: `${r4(s1)} ${f1 >= f0 ? '−' : '+'} ${r4(Math.abs(f1 - f0))} = ${rs4(answer)}` },
      ],
      explanation: `First futures price less last basis, with basis = futures price − spot rate. The rate is the same for a payment and for a receipt. Only the last basis was open on the first day. A move of the spot rate from ${r4(s0)} to ${r4(s1)} does not matter.`,
      answer,
      errors: keyed(rng, [
        err(f0 + basis, 'Used the basis with the wrong sign.', 'Spot lies below the futures price, so the basis is taken off.'),
        err(f0, 'Took the first futures price.', 'It would be reached only with a last basis of nil.'),
        err(s1 + (f1 - f0), 'Counted the futures the wrong way.', 'What the spot rate loses, the futures win back, and the other way round.'),
        err(s1, 'Took the last spot rate.', 'The result of the futures is missing.'),
        err(s0, 'Took the first spot rate.', 'Futures fix the futures price and not the spot rate of today.'),
      ], 4),
    };
  }, 40),
  check(q) { return grab(q, /futures at ₹ ([\d.]+\d),/) + grab(q, /payment, spot is ₹ ([\d.]+\d)/) - grab(q, /futures price ₹ ([\d.]+\d)\./); },
});

const odd = fineTemplate({
  id: 'R17.hedge-that-leaves-a-rest-open',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  apart: 300,
  build: evenly((rng, up) => {
    const [t, c, pay] = [pickTrader(rng), rng.pick(DEALT), rng.bool()];
    const size = rng.pick([5000, 10_000]);
    const k = rng.int(6, 40);
    const rest = rng.pick([1, 2, 3, 4, 6, 7, 8, 9]) * (size / 10);
    const amount = k * size + rest;
    const n = contractsFor(amount, size);
    const s0 = spotRate(rng, c);
    const f0 = futureOf(rng, s0);
    const s1 = onTick(s0 * (1 + ((up ? 1 : -1) * rng.int(14, 60)) / 1000));
    const f1 = onTick(s1 + rng.int(4, 40) * 0.01);
    const g = futuresGain(pay, n * size, f0, f1);
    const answer = amount * s1 + (pay ? -g : g);
    if (!whole(answer, g, amount * s1) || Math.abs(g) < 5_000) return null;
    const wrongN = n === k ? k + 1 : k;
    return {
      text: `${t.firm} will ${pay ? 'pay' : 'receive'} ${fc(c, amount)} in three months. It covers the sum as closely as it can with futures of ${fc(c, size)} each at ${rs4(f0)}. On the day of payment, spot is ${rs4(s1)}, and the futures are closed at ${rs4(f1)}. How many rupees does the firm ${pay ? 'pay' : 'get'} in all?`,
      conventions: [`Only whole contracts can be dealt. ${PER_UNIT(c)} ${NO_FEES}`],
      hints: [`How many contracts lie closest to ${fc(c, amount)}?`, 'The whole sum is dealt at the spot rate. The futures count for their own size.'],
      working: [
        { title: 'Contracts', text: `${plain(amount)} ÷ ${plain(size)} = ${toDecimals(amount / size, 1)}, so ${n}: ${fc(c, n * size)}` },
        { title: 'Spot deal', text: `${plain(amount)} × ${r4(s1)} = ${inr(amount * s1)}` },
        { title: 'Futures', text: `${plain(n * size)} × ${r4(Math.abs(f1 - f0))} = ${inr(Math.abs(g))} ${g > 0 ? 'gain' : 'loss'}` },
        { title: 'Together', text: inr(answer) },
      ],
      explanation: `${n * size > amount ? `The futures are for ${fc(c, n * size - amount)} more than needed. On this part, the firm has a small open position` : `${fc(c, amount - n * size)} stays without cover and is dealt at the spot rate alone`}. The exchange does not cut contracts to size.`,
      answer,
      errors: keyed(rng, [
        err(amount * (s1 + f0 - f1), 'Reckoned as if the futures fitted the sum.', `${n} contracts are for ${fc(c, n * size)}.`),
        err(amount * s1 + ((pay ? -1 : 1) * g * wrongN) / n, `Used ${wrongN} contracts.`, `${n} lie closer to the sum.`),
        err(amount * s1 - (pay ? -g : g), 'Counted the futures the wrong way.', `${pay ? 'Bought' : 'Sold'} futures ${g > 0 ? 'gain' : 'lose'} when the price ${f1 > f0 ? 'rises' : 'falls'}.`),
        err(amount * s1, 'Left out the futures.', `They brought ${rs(g)}.`),
        err(n * size * (s1 + f0 - f1), 'Worked out the covered part only.', `The firm deals ${fc(c, amount)}.`),
      ], 3),
    };
  }, 80),
  check(q) {
    const [a, size, f0, s1, f1] = [grab(q, /(?:pay|receive) \D+([\d,]+\d) in three/), grab(q, /futures of \D+([\d,]+\d) each/), grab(q, /each at ₹ ([\d.]+\d)/), grab(q, /spot is ₹ ([\d.]+\d)/), grab(q, /closed at ₹ ([\d.]+\d)/)];
    return Math.round(a * s1 - Math.round(a / size) * size * (f1 - f0));
  },
});

export const futuresTemplates: Template[] = [tick, margin, number, margins, hedged, effective, odd].map(twoMarks);
