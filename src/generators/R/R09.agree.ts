/** R09 templates on forward rate agreements: names, forward rates, settlement, hedges and arbitrage (c1 to c5). */
import { forwardSimple, longSimple, profitFromWrongRate, rateBehind, settlementSum } from '@/engine/markets/rateContracts';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  CRORE, DAYS_365, RATE, RUPEES, TO_RUPEE, bps, computedTextTemplate, crores, dec, err, figureTemplate, firm, grab, keyed, pickBank, pickBorrower, rupees, twoMarks,
} from './R08.shared';

const MONTHS = 'Interest is simple. A month counts as one twelfth of a year.';
const PAID_EARLY = 'The agreement is settled at the start of the period, discounted with simple interest at the reference rate.';
/** Start and end of the period in months. */
const PERIODS = [[3, 6], [3, 9], [6, 9], [6, 12], [2, 5], [4, 10], [1, 4], [2, 8], [5, 11], [3, 7]] as const;
const plural = (n: number, w = 'month') => `${n} ${w}${n === 1 ? '' : 's'}`;
const drawPeriod = (rng: Rng) => rng.pick(PERIODS);

// ---------------------------------------------------------------- c1

const readName = computedTextTemplate({
  id: 'R09.read-the-name-of-an-agreement',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const a = rng.int(1, 9);
    const len = rng.pick([2, 3, 4, 5, 6, 9].filter((x) => x !== a));
    const b = a + len;
    const say = (start: number, n: number, side: string) => `Starts in ${plural(start)}, runs for ${plural(n)}; ${side}`;
    const rises = rng.bool();
    const who = pickBorrower(rng);
    const [right, wrong] = rises ? ['the bank pays', 'the firm pays'] : ['the firm pays', 'the bank pays'];
    const now = rng.int(130, 160) * 5;
    const ref = now + (rises ? 1 : -1) * rng.int(6, 20) * 5;
    return {
      text: `${who} buys a ${a} × ${b} forward rate agreement at ${bps(now)} from its bank today. When does the period that it covers begin, how long is it, and who pays if the reference rate is ${bps(ref)} on the settlement date?`,
      hints: ['Both figures of the name are counted from today.', 'The buyer is paid if rates have risen above the agreed rate.'],
      working: [
        { title: 'Period', text: `From the end of month ${a} to the end of month ${b}: ${b} − ${a} = ${plural(len)}` },
        { title: 'Payment', text: `The reference rate is ${rises ? 'above' : 'below'} the agreed rate, so ${rises ? 'the seller, here the bank, pays' : `the buyer, here the firm, pays`}` },
      ],
      explanation: 'The first figure gives the start, the second the end. The difference is the length of the loan or deposit that is covered.',
      correct: say(a, len, right),
      errors: [
        err(say(a, len, wrong), 'Turned the payment round.', `The buyer ${rises ? 'is paid after a rise' : 'has to pay after a fall'}, just as its loan gets ${rises ? 'dearer' : 'cheaper'}.`, true),
        err(say(a, b, right), 'Took the second figure for the length.', `It is the end of the period, counted from today. The length is ${plural(len)}.`),
        err(say(len, a, right), 'Mixed up start and length.', `The period starts in ${plural(a)}.`),
        err(say(a, b, wrong), 'Took the second figure for the length and turned the payment round.', `The length is ${plural(len)}, and the buyer ${rises ? 'is paid after a rise' : 'pays after a fall'}.`),
      ],
    };
  },
  check(q) {
    const [, a, b] = (/a (\d+) × (\d+) forward/.exec(q.prompt.text) ?? []).map(Number) as [number, number, number];
    const up = grab(q, /rate is ([\d.]+)% on the/) > grab(q, /agreement at ([\d.]+)%/);
    return `Starts in ${plural(a)}, runs for ${plural(b - a)}; ${up ? 'the bank pays' : 'the firm pays'}`;
  },
});

const quotes = computedTextTemplate({
  id: 'R09.right-side-of-the-quote',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const picks = rng.shuffle([...PERIODS]).slice(0, 3).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const start = rng.int(130, 160) * 5;
    const rows = picks.map(([a, b], i) => ({ a, b, bid: start + i * 7 + rng.int(0, 2) * 2, ask: 0 })).map((r) => ({ ...r, ask: r.bid + rng.pick([6, 8, 10]) }));
    const k = rng.int(0, 2);
    const row = rows[k] as (typeof rows)[number];
    const twin = rows[(k + 1) % 3] as (typeof rows)[number];
    const loan = rng.bool();
    const len = row.b - row.a;
    if (rows.some((r) => r !== row && r.a === row.a && r.b - r.a === len)) return null;
    const say = (buys: boolean, r: { a: number; b: number }, bp: number) => `${buys ? 'Buy' : 'Sell'} ${r.a} × ${r.b} at ${bps(bp)}`;
    return {
      text: `${pickBank(rng)} quotes forward rate agreements as shown. ${pickBorrower(rng)} will ${loan ? 'need a loan' : 'place money'} in ${plural(row.a)}, for ${plural(len)}, and wants to fix the rate today. What should it do?`,
      tables: [{ head: ['Agreement', 'The bank buys at', 'The bank sells at'], rows: rows.map((r) => [`${r.a} × ${r.b}`, bps(r.bid), bps(r.ask)]) }],
      hints: [`Which period fits? It starts in ${plural(row.a)} and ends after how many months from today?`, loan ? 'A later borrower wants to be paid if rates rise.' : 'Whoever places money later wants to be paid if rates fall.'],
      working: [
        { title: 'Period', text: `${row.a} + ${len} = ${row.b}, so ${row.a} × ${row.b}` },
        { title: 'Side and rate', text: loan ? `A borrower buys. The bank sells at ${bps(row.ask)}` : `A depositor sells. The bank buys at ${bps(row.bid)}` },
      ],
      explanation: 'The bank buys at the lower rate and sells at the higher one. The gap is its pay.',
      correct: say(loan, row, loan ? row.ask : row.bid),
      errors: [
        err(say(!loan, row, loan ? row.bid : row.ask), 'Turned the side round.', loan ? 'A later borrower buys, to be paid after a rise.' : 'Whoever places money later sells, to be paid after a fall.', true),
        err(say(loan, row, loan ? row.bid : row.ask), 'Took the better side of the quote.', `The customer ${loan ? 'buys at the higher' : 'sells at the lower'} rate.`),
        err(say(loan, twin, loan ? twin.ask : twin.bid), 'Took an agreement for another period.', `The period needed runs from the end of month ${row.a} to the end of month ${row.b}.`),
        err(say(!loan, twin, loan ? twin.bid : twin.ask), 'Took the wrong period and the wrong side.', `The period is ${row.a} × ${row.b}, and a ${loan ? 'borrower buys' : 'depositor sells'}.`),
      ],
    };
  },
  check(q) {
    const loan = q.prompt.text.includes('need a loan');
    const [a, len] = [grab(q, /in (\d+) months?, for/), grab(q, /, for (\d+) month/)];
    const row = (q.prompt.tables?.[0]?.rows ?? []).find((r) => r[0] === `${a} × ${a + len}`) ?? [];
    return `${loan ? 'Buy' : 'Sell'} ${row[0]} at ${row[loan ? 2 : 1]}`;
  },
});

// ---------------------------------------------------------------- c2

const forwardRate = figureTemplate({
  id: 'R09.forward-rate-out-of-two-rates',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const [a, b] = drawPeriod(rng);
    const s = rng.int(120, 160) * 5;
    const l = s + rng.int(3, 18) * 5 * (rng.bool(0.6) ? 1 : -1);
    const f = forwardSimple(s / 100, a / 12, l / 100, b / 12);
    const [gs, gl] = [1 + (s * a) / 120_000, 1 + (l * b) / 120_000];
    return {
      text: `Money for ${plural(a)} costs ${bps(s)} a year, money for ${plural(b)} costs ${bps(l)} a year. Which rate is fair for a ${a} × ${b} forward rate agreement?`,
      conventions: [MONTHS, 'Do not round before the end. Give the rate for a year, to two decimal places.'],
      hints: ['One rupee can grow in one long step, or in two steps with the forward rate in the second one.', `The second step lasts ${plural(b - a)}.`],
      working: [
        { title: 'One long step', text: `1 + ${bps(l)} × ${b} ÷ 12 = ${dec(gl, 6)}` },
        { title: 'First of two steps', text: `1 + ${bps(s)} × ${a} ÷ 12 = ${dec(gs, 6)}` },
        { title: 'Second step', text: `${dec(gl, 6)} ÷ ${dec(gs, 6)} − 1 = ${dec((gl / gs - 1) * 100, 4)}% for ${plural(b - a)}` },
        { title: 'For a year', text: `${dec((gl / gs - 1) * 100, 4)}% × 12 ÷ ${b - a} = ${bps(f * 100)}` },
      ],
      explanation: `The rate for ${plural(b)} is roughly an average of the two stretches. As it is ${l > s ? 'higher' : 'lower'} than the rate for ${plural(a)}, the later stretch has to be ${l > s ? 'dearer' : 'cheaper'} still.`,
      answer: f,
      errors: keyed(rng, [
        err((l * b - s * a) / (b - a) / 100, 'Left out interest on interest.', 'The interest of the first step is there to earn more in the second one, so divide the two growth figures.'),
        err((l + s) / 200, 'Took the average of the two rates.', 'The long rate is the average. The later stretch has to lie on the far side of it.'),
        err((gl / gs - 1) * 100 * (12 / b), 'Spread the second step over the whole time.', `It lasts ${plural(b - a)}.`),
        err((2 * l - s) / 100, 'Added the gap to the long rate without looking at the times.', 'This would be a rough guess only if both stretches had the same length.'),
        err((gl / gs - 1) * 100, 'Did not turn the result into a yearly rate.', `It is the interest for ${plural(b - a)}.`),
      ], 2),
    };
  },
  check(q) {
    const [, a, s, b, l] = (/for (\d+) months? costs ([\d.]+)% a year, money for (\d+) months costs ([\d.]+)%/.exec(q.prompt.text) ?? []).map(Number) as [number, number, number, number, number];
    return ((1200 + l * b) / (1200 + s * a) - 1) * (1200 / (b - a));
  },
});

const longRate = figureTemplate({
  id: 'R09.cost-of-a-short-loan-with-an-agreement',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const [a, b] = drawPeriod(rng);
    const s = rng.int(130, 165) * 5;
    const f = s + rng.int(6, 26) * 5 * (rng.bool() ? 1 : -1);
    const [t1, t2] = [a / 12, (b - a) / 12];
    const l = longSimple(s / 100, t1, f / 100, t2);
    const growth = (1 + (s * t1) / 10_000) * (1 + (f * t2) / 10_000);
    const who = pickBorrower(rng);
    return {
      text: `${who} needs money for ${plural(b)}. It borrows for ${plural(a)} at ${bps(s)} a year, buys a ${a} × ${b} forward rate agreement at ${bps(f)}, and will then borrow again at the reference rate, together with the interest that is due by then. Which yearly rate does it pay for the whole ${plural(b)}?`,
      conventions: [MONTHS, 'The agreement covers the full sum of the second loan, and the lender asks for no margin. Give the rate to two decimal places.'],
      hints: ['How much does one rupee of debt grow to, step by step?'],
      working: [
        { title: 'Growth of one rupee', text: `(1 + ${bps(s)} × ${a} ÷ 12) × (1 + ${bps(f)} × ${b - a} ÷ 12) = ${dec(growth, 6)}` },
        { title: 'For a year', text: `${dec((growth - 1) * 100, 4)}% × 12 ÷ ${b} = ${bps(l * 100)}` },
      ],
      explanation: 'The agreement has fixed the rate of the second loan today. So this is a loan for the whole time, put together from two parts. If a bank asks more for one long loan, the two parts are the better choice.',
      answer: l,
      errors: keyed(rng, [
        err((s * a + f * (b - a)) / b / 100, 'Left out interest on interest.', 'The interest of the first loan is borrowed again.'),
        err((s + f) / 200, 'Took the simple average of the two rates.', a * 2 === b ? 'Interest is borrowed again, so the rate is slightly higher.' : 'The two loans do not run for the same time, and interest is borrowed again.'),
        err((growth - 1) * 100, 'Did not turn the result into a yearly rate.', `It is the interest for ${plural(b)}.`),
        err(f / 100, 'Gave the agreed rate alone.', `It holds for the last ${plural(b - a)} only.`),
        err((s * (b - a) + f * a) / b / 100, 'Mixed up the lengths of the two loans.', `The first one runs for ${plural(a)}, the second one for ${plural(b - a)}.`),
      ], 2),
    };
  },
  check(q) {
    const [, b, a, s] = (/for (\d+) months\. It borrows for (\d+) months? at ([\d.]+)%/.exec(q.prompt.text) ?? []).map(Number) as [number, number, number, number];
    const f = grab(q, /agreement at ([\d.]+)%/);
    return (((1200 + s * a) * (1200 + f * (b - a))) / 1200 - 1200) / b;
  },
});

// ---------------------------------------------------------------- c3

const atTheEnd = computedTextTemplate({
  id: 'R09.extra-interest-that-is-made-good',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [a, b] = drawPeriod(rng);
    const len = b - a;
    const sum = rng.int(3, 16) * 5 * CRORE;
    const f = rng.int(130, 165) * 5;
    const gap = rng.int(6, 24) * 5 * (rng.bool() ? 1 : -1);
    const x = (sum * Math.abs(gap) * len) / 120_000;
    if (!Number.isInteger(x)) return null;
    const [who, bank] = [pickBorrower(rng), pickBank(rng)];
    const say = (toFirm: boolean, v: number) => `${toFirm ? bank : who} owes ${rupees(v)}`;
    const up = gap > 0;
    return {
      text: `${who} has bought a ${a} × ${b} forward rate agreement on ${crores(sum)} at ${bps(f)} from ${bank}. On the settlement date the reference rate is ${bps(f + gap)}. Which difference in interest does the agreement make good, seen from the **end** of the period, before any discounting?`,
      conventions: [MONTHS],
      hints: ['By how much does the reference rate differ from the agreed rate?', `The difference counts for ${plural(len)}.`],
      working: [
        { title: 'Difference of the rates', text: `${bps(Math.abs(gap))} a year` },
        { title: 'For the period', text: `${crores(sum)} × ${bps(Math.abs(gap))} × ${len} ÷ 12 = ${rupees(x)}` },
        { title: 'Who owes it', text: up ? `The rate has risen, so the seller ${bank}` : `The rate has fallen, so the buyer ${who}` },
      ],
      explanation: 'In practice this sum is discounted and paid at the start of the period.',
      correct: say(up, x),
      errors: [
        err(say(!up, x), 'Turned the direction round.', up ? 'After a rise the buyer is paid.' : 'After a fall the buyer has to pay.', true),
        err(say(up, (x * 12) / len), 'Took the difference of a full year.', `The period has ${plural(len)}.`),
        err(say(up, (x * b) / len), `Counted ${plural(b)} for the period.`, `The period runs from the end of month ${a} to the end of month ${b}, which is ${plural(len)}.`),
        err(say(!up, (x * 12) / len), 'Turned the direction round and took a full year.', `The period has ${plural(len)}, and the ${up ? 'seller' : 'buyer'} owes the difference.`),
      ],
    };
  },
  check(q) {
    const [, who, a, b, sum, f, bank] = /^(.+?) has bought a (\d+) × (\d+) .*? on ₹ (\d+) crore at ([\d.]+)% from (.+?)\. On/.exec(q.prompt.text) ?? [];
    const d = grab(q, /reference rate is ([\d.]+)%/) - Number(f);
    return `${d > 0 ? bank : who} owes ${rupees((Number(sum) * CRORE * Math.abs(d) * (Number(b) - Number(a))) / 1200)}`;
  },
});

const settlement = computedTextTemplate({
  id: 'R09.settlement-sum-of-an-agreement',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [a, b] = rng.pick([[3, 6], [3, 9], [6, 9], [6, 12], [2, 5], [1, 4], [2, 8]] as const);
    const days = b - a === 3 ? rng.pick([90, 91, 92]) : rng.pick([181, 182, 183, 184]);
    const sum = rng.int(3, 16) * 5 * CRORE;
    const f = rng.int(130, 165) * 5;
    const gap = rng.int(8, 26) * 5 * (rng.bool() ? 1 : -1);
    const ref = f + gap;
    const t = days / 365;
    const s = settlementSum(sum, ref / 100, f / 100, t);
    const bare = (sum * gap * days) / 3_650_000;
    if (!firm(s)) return null;
    const [who, bank] = [pickBorrower(rng), pickBank(rng)];
    const sells = rng.bool(0.4);
    // The sum goes to the buyer after a rise.
    const toWho = gap > 0 !== sells;
    const say = (own: boolean, v: number) => `${own ? bank : who} pays ${rupees(Math.abs(v))}`;
    return {
      text: `${who} has ${sells ? 'sold a' : 'bought a'} ${a} × ${b} forward rate agreement on ${crores(sum)} at ${bps(f)} ${sells ? 'to' : 'from'} ${bank}. The period has ${days} days. On the settlement date the reference rate is ${bps(ref)}. What is paid on this day, and by whom?`,
      conventions: [DAYS_365, PAID_EARLY, TO_RUPEE],
      hints: ['First find the difference in interest at the end of the period.', 'Then discount it to the start of the period. At which rate can the money be placed on this day?'],
      working: [
        { title: 'Difference at the end', text: `${rupees(sum)} × ${bps(Math.abs(gap))} × ${days} ÷ 365 = ${rupees(Math.abs(bare))}` },
        { title: 'Discounted', text: `${rupees(Math.abs(bare))} ÷ (1 + ${bps(ref)} × ${days} ÷ 365) = ${rupees(Math.abs(s))}` },
        { title: 'Who pays', text: `The rate has ${gap > 0 ? 'risen, so the buyer is paid' : 'fallen, so the seller is paid'}. The ${gap > 0 ? 'seller' : 'buyer'} is ${toWho ? bank : who}` },
      ],
      explanation: 'The payment is made at the start of the period, but the interest that it makes good falls due at the end. Placed at the reference rate, it grows to just the difference.',
      correct: say(toWho, s),
      errors: [
        err(say(!toWho, s), 'Turned the direction round.', `${who} is the ${sells ? 'seller' : 'buyer'}. After a ${gap > 0 ? 'rise' : 'fall'} the ${gap > 0 ? 'buyer' : 'seller'} is paid.`, true),
        err(say(toWho, bare), 'Forgot to discount.', 'The sum is paid at the start of the period.'),
        err(say(toWho, bare / (1 + (f * days) / 3_650_000)), 'Discounted at the agreed rate.', 'On this day money can be placed at the reference rate.'),
        err(say(!toWho, bare), 'Turned the direction round and forgot to discount.', `The ${gap > 0 ? 'buyer' : 'seller'} is paid, at the start of the period.`),
      ],
    };
  },
  check(q) {
    const [, who, deal, sum, f, bank] = /^(.+?) has (bought|sold) a .*? on ₹ (\d+) crore at ([\d.]+)% (?:from|to) (.+?)\. The/.exec(q.prompt.text) ?? [];
    const [days, ref] = [grab(q, /has (\d+) days/), grab(q, /reference rate is ([\d.]+)%/)];
    const d = ref - Number(f);
    const paid = (Number(sum) * CRORE * Math.abs(d) * days) / (36_500 + ref * days);
    return `${(d > 0) === (deal === 'bought') ? bank : who} pays ${rupees(paid)}`;
  },
});

const behind = figureTemplate({
  id: 'R09.reference-rate-behind-a-settlement',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATE,
  build(rng) {
    const [a, b] = rng.pick([[3, 9], [6, 12], [2, 8], [4, 10], [6, 18], [3, 15]] as const);
    const t = (b - a) / 12;
    const sum = rng.int(4, 16) * 5 * CRORE;
    const f = rng.int(130, 160) * 5;
    const ref = f + rng.int(10, 30) * 5 * (rng.bool() ? 1 : -1);
    const paid = Math.round(settlementSum(sum, ref / 100, f / 100, t));
    const s = Math.abs(paid);
    const up = paid > 0;
    const r = rateBehind(sum, paid, f / 100, t);
    const flat = (s / sum / t) * 100;
    const [who, bank] = [pickBorrower(rng), pickBank(rng)];
    const x = (1 + (f * t) / 10_000) * sum;
    return {
      text: `${who} bought a ${a} × ${b} forward rate agreement on ${crores(sum)} at ${bps(f)} from ${bank}. On the settlement date ${up ? `${bank} paid ${who}` : `${who} paid ${bank}`} ${rupees(s)}. What was the reference rate on this day?`,
      conventions: [MONTHS, PAID_EARLY, 'Give the rate to two decimal places.'],
      hints: ['Write down the rule for the settlement, with the reference rate as the unknown.', 'Or ask: which rate turns the notional amount less what the buyer got into the notional amount with interest at the agreed rate?'],
      working: [
        { title: 'Both sides at the end of the period', text: `(${rupees(sum)} ${up ? '−' : '+'} ${rupees(s)}) × (1 + rate × ${b - a} ÷ 12) = ${rupees(sum)} × (1 + ${bps(f)} × ${b - a} ÷ 12) = ${rupees(x)}` },
        { title: 'Growth', text: `${rupees(x)} ÷ ${rupees(sum - paid)} = ${dec(x / (sum - paid), 6)}` },
        { title: 'Rate', text: `${dec((x / (sum - paid) - 1) * 100, 4)}% × 12 ÷ ${b - a} = ${bps(r * 100)}` },
      ],
      explanation: `The buyer ${up ? 'was paid, so the rate had risen above' : 'had to pay, so the rate had fallen below'} ${bps(f)}. A borrower who takes ${up ? 'the payment off the loan' : 'the payment on top of the loan'} owes at the end just what the agreed rate promised.`,
      answer: r,
      errors: keyed(rng, [
        err(f / 100 + (up ? flat : -flat), 'Forgot that the payment is discounted.', 'The difference in interest at the end of the period is larger than what was paid at its start.'),
        err(f / 100 - (up ? r - f / 100 : r - f / 100), 'Turned the direction round.', `The buyer ${up ? 'is paid only after a rise' : 'has to pay only after a fall'}.`),
        err(f / 100 + (up ? 1 : -1) * flat * t, 'Took the difference of the period for that of a year.', `The period has ${b - a} months.`),
        err(f / 100 + (up ? 1 : -1) * flat * (1 + (f * t) / 10_000), 'Discounted at the agreed rate.', 'The payment is discounted at the reference rate, which is the unknown here.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = [grab(q, /a (\d+) ×/), grab(q, /× (\d+) forward/)];
    const N = grab(q, /on ₹ (\d+) crore/) * CRORE;
    const S = grab(q, /Bank paid .+? ₹ ([\d,]+\d)\./) || -grab(q, /paid .+? Bank ₹ ([\d,]+\d)\./);
    const g = (N * (1200 + grab(q, /at ([\d.]+)% from/) * (b - a))) / (1200 * (N - S));
    return ((g - 1) * 1200) / (b - a);
  },
});

// ---------------------------------------------------------------- c4

const loanCost = figureTemplate({
  id: 'R09.rate-of-a-loan-that-was-fixed-ahead',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const [a, b] = drawPeriod(rng);
    const f = rng.int(130, 160) * 5;
    const m = rng.int(8, 36) * 5;
    const ref = f + rng.int(8, 24) * 5 * (rng.bool() ? 1 : -1);
    const who = pickBorrower(rng);
    return {
      text: `${who} buys a ${a} × ${b} forward rate agreement at ${bps(f)} for a loan that it will take at the reference rate + ${bps(m)}. On the settlement date the reference rate is ${bps(ref)}. Which yearly rate does the loan cost in the end, after the settlement?`,
      conventions: ['The settlement is placed or borrowed at the reference rate until the interest on the loan is due. Agreement and loan are for the same sum and days.'],
      hints: ['What does the lender get, and what does the agreement add or take?'],
      working: [
        { title: 'Loan', text: `${bps(ref)} + ${bps(m)} = ${bps(ref + m)}` },
        { title: 'Agreement', text: `${ref > f ? 'Received' : 'Paid'}: ${bps(Math.max(ref, f))} − ${bps(Math.min(ref, f))} = ${bps(Math.abs(ref - f))}` },
        { title: 'In the end', text: `${bps(ref + m)} ${ref > f ? '−' : '+'} ${bps(Math.abs(ref - f))} = ${bps(f + m)}` },
      ],
      explanation: 'Agreed rate + margin of the lender: this was known on the first day, whatever the reference rate would be.',
      answer: (f + m) / 100,
      errors: keyed(rng, [
        err((ref + m) / 100, 'Left out the settlement.', `The agreement ${ref > f ? 'brought' : 'cost'} ${bps(Math.abs(ref - f))}.`),
        err(f / 100, 'Forgot the margin of the lender.', `The lender asks for ${bps(m)} above the reference rate.`),
        err((2 * ref - f + m) / 100, 'Turned the settlement round.', ref > f ? 'After a rise the buyer is paid.' : 'After a fall the buyer has to pay.'),
        err((f - m) / 100, 'Took the margin off.', 'The borrower pays it.'),
      ], 2),
    };
  },
  check: (q) => grab(q, /agreement at ([\d.]+)%/) + grab(q, /rate \+ ([\d.]+)%/),
});

const depositor = figureTemplate({
  id: 'R09.interest-on-a-deposit-fixed-ahead',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick([[3, 6], [3, 9], [6, 9], [6, 12], [2, 5], [1, 4], [2, 8]] as const);
    const days = b - a === 3 ? rng.pick([90, 91, 92]) : rng.pick([181, 182, 183, 184]);
    const sum = rng.int(2, 12) * 5 * CRORE;
    const f = rng.int(130, 160) * 5;
    const less = rng.int(3, 10) * 5;
    const ref = f + rng.int(8, 24) * 5 * (rng.bool() ? 1 : -1);
    const on = (bp: number) => (sum * bp * days) / 3_650_000;
    const answer = on(f - less);
    if (!firm(answer)) return null;
    const who = rng.pick(['A college trust', 'A temple trust', 'A pension fund', 'A cooperative society', 'A film studio'] as const);
    const fell = ref < f;
    return {
      text: `${who} sold a ${a} × ${b} forward rate agreement on ${crores(sum)} at ${bps(f)}, to fix the interest on a deposit. The period has ${days} days. On the settlement date the reference rate is ${bps(ref)}, and the deposit is made at the reference rate − ${bps(less)}. How much interest do deposit and agreement bring together, reckoned at the end of the period?`,
      conventions: [DAYS_365, 'The settlement is placed or borrowed at the reference rate until the end of the period.', TO_RUPEE],
      hints: ['Which rate does the deposit bring?', 'The seller is paid after a fall and pays after a rise.'],
      working: [
        { title: 'Deposit', text: `${rupees(sum)} × ${bps(ref - less)} × ${days} ÷ 365 = ${rupees(on(ref - less))}` },
        { title: 'Agreement, at the end', text: `${rupees(sum)} × ${bps(Math.abs(ref - f))} × ${days} ÷ 365 = ${rupees(on(Math.abs(ref - f)))}, ${fell ? 'received' : 'paid'}` },
        { title: 'Together', text: `${rupees(sum)} × ${bps(f - less)} × ${days} ÷ 365 = ${rupees(answer)}` },
      ],
      explanation: `The rate was fixed at ${bps(f)} − ${bps(less)} = ${bps(f - less)} on the day of the deal.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(on(ref - less), 'Left out the agreement.', `It ${fell ? 'brought' : 'cost'} ${rupees(on(Math.abs(ref - f)))}.`),
        err(on(2 * ref - f - less), 'Turned the settlement round.', fell ? 'After a fall the seller is paid.' : 'After a rise the seller has to pay.'),
        err(on(f), 'Forgot that the deposit brings less than the reference rate.', `${bps(less)} a year is missing.`),
        err((sum * (f - less)) / 10_000, 'Took the interest of a full year.', `The period has ${days} days.`),
      ], 2),
    };
  },
  check: (q) => (grab(q, /on ₹ (\d+) crore/) * CRORE * (grab(q, /crore at ([\d.]+)%/) - grab(q, /rate − ([\d.]+)%/)) * grab(q, /has (\d+) days/)) / 36_500,
});

const smallerLoan = figureTemplate({
  id: 'R09.debt-when-the-settlement-lowers-the-loan',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick([[3, 9], [6, 12], [2, 8], [3, 6], [6, 9], [4, 10]] as const);
    const len = b - a;
    const sum = rng.int(4, 16) * 5 * CRORE;
    const f = rng.int(130, 160) * 5;
    const gap = rng.int(10, 30) * 5 * (rng.bool() ? 1 : -1);
    const ref = f + gap;
    const m = rng.int(6, 24) * 5;
    const s = Math.round(settlementSum(sum, ref / 100, f / 100, len / 12));
    const loan = sum - s;
    const grown = loan * (1 + ((ref + m) * len) / 120_000);
    if (!firm(grown)) return null;
    const up = s > 0;
    const who = pickBorrower(rng);
    const g = (bp: number) => 1 + (bp * len) / 120_000;
    return {
      text: `${who} needs ${crores(sum)} in ${plural(a)}, for ${plural(len)}. It has bought a ${a} × ${b} forward rate agreement on this sum at ${bps(f)}. On the settlement date the reference rate is ${bps(ref)}. ${who} borrows ${crores(sum)} ${up ? 'less what it receives' : 'and what it has to pay'} under the agreement, at the reference rate + ${bps(m)}. How much does it owe at the end of the period?`,
      conventions: [MONTHS, PAID_EARLY, 'Round the settlement and the answer to the nearest rupee.'],
      hints: [`Does the agreement bring money or cost money?`, 'The loan is not exactly the sum that is needed. Work out its size first.'],
      working: [
        { title: 'Settlement', text: `${rupees(sum)} × ${bps(Math.abs(gap))} × ${len} ÷ 12 ÷ (1 + ${bps(ref)} × ${len} ÷ 12) = ${rupees(Math.abs(s))}, ${up ? 'received' : 'paid'}` },
        { title: 'Loan', text: `${rupees(sum)} ${up ? '−' : '+'} ${rupees(Math.abs(s))} = ${rupees(loan)}` },
        { title: 'Debt at the end', text: `${rupees(loan)} × (1 + ${bps(ref + m)} × ${len} ÷ 12) = ${rupees(grown)}` },
      ],
      explanation: `At ${bps(f)} + ${bps(m)} on the full sum, the debt would be ${rupees(sum * g(f + m))}. The small gap comes from the margin on the settlement sum.`,
      answer: Math.round(grown),
      errors: keyed(rng, [
        err(sum * g(ref + m), 'Left out the agreement.', `It ${up ? 'brought' : 'cost'} ${rupees(Math.abs(s))} on the settlement date.`),
        err((sum + s) * g(ref + m), 'Turned the settlement round.', up ? 'After a rise the buyer is paid, so the loan is smaller.' : 'After a fall the buyer pays, so the loan is larger.'),
        err(sum * g(f), 'Forgot the margin of the lender.', `The loan costs ${bps(m)} above the reference rate.`),
        err(loan * g(ref + m) - sum, 'Took the needed sum off.', 'The question asks for the whole debt, with the principal.'),
        err(loan * (1 + (ref + m) / 10_000), 'Took the interest of a full year.', `The loan runs for ${plural(len)}.`),
      ], 2),
    };
  },
  check(q) {
    const N = grab(q, /needs ₹ (\d+) crore/) * CRORE;
    const len = grab(q, /, for (\d+) month/);
    const [f, r, m] = [grab(q, /sum at ([\d.]+)%/), grab(q, /reference rate is ([\d.]+)%/), grab(q, /rate \+ ([\d.]+)%/)];
    return (N - Math.round((N * (r - f) * len) / (1200 + r * len))) * (1 + ((r + m) * len) / 1200);
  },
});

// ---------------------------------------------------------------- c5

/** Two spot rates and an agreed rate that is clearly off the fair one. */
function drawWrong(rng: Rng) {
  const [a, b] = drawPeriod(rng);
  const s = rng.int(120, 150) * 5;
  const l = s + rng.int(2, 14) * 5 * (rng.bool(0.6) ? 1 : -1);
  const fair = forwardSimple(s / 100, a / 12, l / 100, b / 12) * 100;
  const q = Math.round(fair / 5) * 5 + rng.int(5, 14) * 5 * (rng.bool() ? 1 : -1);
  return { a, b, s, l, fair, q };
}

const arbitrageSteps = computedTextTemplate({
  id: 'R09.steps-to-a-riskless-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const { a, b, s, l, fair, q } = drawWrong(rng);
    const cheap = q < fair;
    const say = (buy: boolean, longLend: boolean) => `${buy ? 'Buy' : 'Sell'} the agreement, borrow for ${plural(longLend ? a : b)}, lend for ${plural(longLend ? b : a)}`;
    return {
      text: `A treasurer can borrow and lend at ${bps(s)} a year for ${plural(a)} and at ${bps(l)} a year for ${plural(b)}. A bank deals in ${a} × ${b} forward rate agreements at ${bps(q)}. Which steps bring a profit without risk?`,
      conventions: [MONTHS, 'Leave out margins and costs of dealing.'],
      hints: ['Work out the fair rate first. Is the agreement too cheap or too dear?', 'Buy what is cheap. Then close the gap in time with the other two deals.'],
      working: [
        { title: 'Fair rate', text: `((1 + ${bps(l)} × ${b} ÷ 12) ÷ (1 + ${bps(s)} × ${a} ÷ 12) − 1) × 12 ÷ ${b - a} = ${bps(fair)}` },
        { title: 'Compare', text: `${bps(q)} is ${cheap ? 'below' : 'above'} it, so the agreement is ${cheap ? 'bought' : 'sold'}` },
        { title: 'The other deals', text: cheap ? `Money borrowed for ${plural(a)} must be renewed at month ${a}. The agreement fixes this rate. So lend for ${plural(b)}` : `Money lent for ${plural(a)} is lent again at month ${a}. The agreement fixes this rate. So borrow for ${plural(b)}` },
      ],
      explanation: cheap ? 'The renewed loan costs less than the forward rate that lies in the long deposit.' : 'The renewed deposit brings more than the forward rate that lies in the long loan.',
      correct: say(cheap, cheap),
      errors: [
        err(say(!cheap, !cheap), 'Turned the whole plan round.', `This brings a sure loss, as the agreement is too ${cheap ? 'cheap' : 'dear'}.`, true),
        err(say(cheap, !cheap), 'Chose the wrong lengths for loan and deposit.', cheap ? 'The buyer needs a loan that is renewed at the start of the period.' : 'The seller needs a deposit that is renewed at the start of the period.'),
        err(say(!cheap, cheap), 'Chose the wrong side of the agreement.', `At ${bps(q)} against a fair rate of ${bps(fair)}, it has to be ${cheap ? 'bought' : 'sold'}.`),
      ],
    };
  },
  check(q) {
    const [a, b] = [grab(q, /in (\d+) ×/), grab(q, /× (\d+) forward/)];
    const [s, l, f] = [grab(q, /lend at ([\d.]+)%/), grab(q, /and at ([\d.]+)% a year/), grab(q, /agreements at ([\d.]+)%/)];
    // Which way to month b brings more: the long rate, or short rate and agreement?
    const long = (1200 + l * b) * 1200 > (1200 + s * a) * (1200 + f * (b - a));
    return `${long ? 'Buy' : 'Sell'} the agreement, borrow for ${plural(long ? a : b)}, lend for ${plural(long ? b : a)}`;
  },
});

const arbitrageProfit = figureTemplate({
  id: 'R09.riskless-profit-from-a-wrong-rate',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { a, b, s, l, fair, q } = drawWrong(rng);
    const sum = rng.int(2, 10) * 10 * CRORE;
    const cheap = q < fair;
    const answer = profitFromWrongRate(sum, s / 100, a / 12, l / 100, b / 12, q / 100);
    const [gs, gl, gf] = [1 + (s * a) / 120_000, 1 + (l * b) / 120_000, 1 + (q * (b - a)) / 120_000];
    if (!firm(answer) || !firm(sum * gs) || !firm(sum * gs * gf)) return null;
    const plain = (sum * Math.abs(l * b - s * a - q * (b - a))) / 120_000;
    return {
      text: `A treasurer can borrow and lend ${crores(sum)} at ${bps(s)} a year for ${plural(a)} and at ${bps(l)} a year for ${plural(b)}. A bank deals in ${a} × ${b} forward rate agreements at ${bps(q)}, which is not the fair rate. Which profit is there at the end of month ${b}, without risk and without own money?`,
      conventions: [MONTHS, `The agreement is made for ${crores(sum)} with the interest of the first ${plural(a)}. Leave out margins and costs of dealing.`, TO_RUPEE],
      hints: [`What does ${crores(sum)} grow to in one step of ${plural(b)}?`, 'And in two steps, with the agreed rate in the second one?'],
      working: [
        { title: 'One step', text: `${rupees(sum)} × (1 + ${bps(l)} × ${b} ÷ 12) = ${rupees(sum * gl)}` },
        { title: 'Two steps', text: `${rupees(sum)} × (1 + ${bps(s)} × ${a} ÷ 12) × (1 + ${bps(q)} × ${b - a} ÷ 12) = ${rupees(sum * gs * gf)}` },
        { title: 'Profit', text: `Lend the ${cheap ? 'long' : 'short'} way, borrow the ${cheap ? 'short' : 'long'} way: ${rupees(answer)}` },
      ],
      explanation: `The fair rate is ${bps(fair)}. At ${bps(q)} the agreement is too ${cheap ? 'cheap, so it is bought' : 'dear, so it is sold'}. Deals like this push the quoted rate back towards the fair one.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(plain, 'Left out interest on interest.', 'After the first step, the interest is renewed as well.'),
        err((sum * Math.abs(fair - q)) / 10_000, 'Took the gap between the rates for a full year.', `The agreement covers ${plural(b - a)}.`),
        err((sum * Math.abs(l - q)) / 10_000, 'Compared the agreed rate with the long rate.', 'The agreed rate has to be compared with the forward rate that lies between the two dates.'),
        err(Math.abs(sum * (gl - gf)), 'Left out the first step.', `The short deal runs for ${plural(a)} before the agreement begins.`),
        err(answer / (gs * gf), 'Discounted the profit to today.', `The question asks for the profit at the end of month ${b}.`),
        err((sum * Math.abs(Math.round(fair) - q) * b) / 120_000, `Counted the gap for ${plural(b)}.`, `The agreement covers ${plural(b - a)}.`),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = [grab(q, /in (\d+) ×/), grab(q, /× (\d+) forward/)];
    const [N, s, l, f] = [grab(q, /lend ₹ (\d+) crore/) * CRORE, grab(q, /crore at ([\d.]+)%/), grab(q, /and at ([\d.]+)% a year/), grab(q, /agreements at ([\d.]+)%/)];
    return Math.abs((N * (1200 + l * b)) / 1200 - (N * (1200 + s * a) * (1200 + f * (b - a))) / 1_440_000);
  },
});

const cheapestWay = computedTextTemplate({
  id: 'R09.one-long-loan-or-two-short-ones',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const { a, b, s, l, fair, q } = drawWrong(rng);
    const two = roundTo(longSimple(s / 100, a / 12, q / 100, (b - a) / 12) * 100, 6);
    if (Math.abs(Math.round(two) - l) < 3 || !firm(two, 0.05)) return null;
    const cheap = two < l;
    const say = (short: boolean, bp: number) => `${short ? 'Two loans' : 'One loan'}, cheaper by ${bps(bp)} a year`;
    const right = Math.abs(l - Math.round(two));
    const naive = Math.abs(q - l);
    const plain = Math.abs(l - Math.round((s + q) / 2));
    return {
      text: `${pickBorrower(rng)} needs money for ${plural(b)}. It can borrow for the whole time at ${bps(l)} a year. Or it borrows for ${plural(a)} at ${bps(s)}, renews loan and interest at the reference rate, and buys a ${a} × ${b} forward rate agreement at ${bps(q)} today. Which way is cheaper, and by how much a year?`,
      conventions: [MONTHS, 'The agreement covers the full sum that is renewed. Compare the rates for the whole time, each rounded to two decimal places.'],
      hints: ['What does one rupee of debt grow to with the two short loans?', 'Turn this into a yearly rate for the whole time.'],
      working: [
        { title: 'Two loans', text: `(1 + ${bps(s)} × ${a} ÷ 12) × (1 + ${bps(q)} × ${b - a} ÷ 12) = ${dec(1 + (two * b) / 120_000, 6)}` },
        { title: 'As a yearly rate', text: `${dec((two * b) / 1200, 4)}% × 12 ÷ ${b} = ${bps(two)}` },
        { title: 'Compare', text: `${bps(two)} against ${bps(l)}: ${cheap ? 'two loans' : 'one loan'}, by ${bps(right)}` },
      ],
      explanation: `The fair rate for the agreement would be ${bps(fair)}. At ${bps(q)} it is ${cheap ? 'cheap, which speaks for the two loans' : 'dear, which speaks for the one long loan'}.`,
      correct: say(cheap, right),
      errors: [
        err(say(!cheap, right), 'Picked the dearer way.', `The two loans cost ${bps(two)}, the long one ${bps(l)}.`, true),
        err(say(q < l, naive), 'Compared the agreed rate with the long rate.', `The agreed rate holds for ${plural(b - a)} only.`),
        err(say((s + q) / 2 < l, plain), 'Took the simple average of the two short rates.', 'The loans run for different times, or interest is renewed as well.'),
        err(say(s < l, Math.abs(l - s)), 'Compared the first short loan with the long one.', `After ${plural(a)} the agreed rate counts.`),
        err(say(!cheap, naive), 'Picked the dearer way and compared the wrong rates.', `The two loans cost ${bps(two)} over the whole time.`),
      ].filter((e) => !/ 0\.00%/.test(e.value)),
    };
  },
  check(q) {
    const [b, l, a, s, f] = [grab(q, /money for (\d+) months/), grab(q, /time at ([\d.]+)%/), grab(q, /borrows for (\d+) month/), grab(q, /borrows for \d+ months? at ([\d.]+)%/), grab(q, /agreement at ([\d.]+)%/)];
    const two = Math.round((((1200 + s * a) * (1200 + f * (b - a))) / 1200 - 1200) / b * 100);
    const d = Math.round(l * 100) - two;
    return `${d > 0 ? 'Two loans' : 'One loan'}, cheaper by ${bps(Math.abs(d))} a year`;
  },
});

export const agreementTemplates: Template[] = [readName, quotes, forwardRate, longRate, atTheEnd, settlement, behind, loanCost, depositor, smallerLoan, arbitrageSteps, arbitrageProfit, cheapestWay].map((t) => twoMarks(t as Template));
