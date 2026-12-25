/** R08 templates on the payments of a date (c4), the value of a running swap (c5) and credit default swaps (c7, c8). */
import type { Table } from '@/content/types';
import { compounded, fixedSide, floatingSide, interestFor, netOfFixedPayer, parRate, protectionPayment, protectionPremium } from '@/engine/markets/swaps';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  BP_NOTE, CRORE, DAYS_365, POINTS, RATE, RUPEES, TO_RUPEE, bps, computedTextTemplate, crores, dec, err, f4, figureTemplate, firm, four, grab, keyed, pickBank, pickBorrower, rupees, twoMarks,
} from './R08.shared';

type Q = { prompt: { text: string; tables?: Table[] } };
const cr = (q: Q, re = /₹ (\d+) crore/): number => grab(q, re) * CRORE;
/** Column `c` of the first table as numbers. */
const column = (q: Q, c = 1): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[c] ?? '').replace(/[%,]/g, '')));
const sumOf = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- c4

const netPayment = computedTextTemplate({
  id: 'R08.net-payment-on-a-date',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const sum = rng.int(4, 20) * 5 * CRORE;
    const days = rng.pick([90, 91, 92, 181, 182, 184]);
    const fixed = rng.int(132, 160) * 5;
    const gap = rng.int(4, 26) * 5 * (rng.bool() ? 1 : -1);
    const float = fixed + gap;
    const net = netOfFixedPayer(sum, fixed / 100, float / 100, days);
    if (!firm(net)) return null;
    const who = pickBorrower(rng);
    const bank = pickBank(rng);
    const say = (pays: boolean, x: number) => (pays ? `${who} pays ${rupees(x)}` : `${bank} pays ${rupees(x)}`);
    const x = Math.abs(net);
    const year = (sum * Math.abs(gap)) / 10_000;
    return {
      text: `${who} has a swap with ${bank} on a notional principal of ${crores(sum)}. ${who} pays ${bps(fixed)} fixed and receives the reference rate, which was set at ${bps(float)} for the period now ending. The period had ${days} days. Which payment is due today?`,
      conventions: [DAYS_365, 'Only the difference is paid.', TO_RUPEE],
      hints: ['Which of the two rates is higher? Its payer owes the difference.', 'The rates are for a year. Take the part for the days of the period.'],
      working: [
        { title: 'Difference of the rates', text: `${bps(Math.max(fixed, float))} − ${bps(Math.min(fixed, float))} = ${bps(Math.abs(gap))} a year` },
        { title: 'For the period', text: `${rupees(sum)} × ${bps(Math.abs(gap))} × ${days} ÷ 365 = ${rupees(x)}` },
        { title: 'Who pays', text: gap > 0 ? `The reference rate is higher, so its payer ${bank} owes the difference` : `The fixed rate is higher, so its payer ${who} owes the difference` },
      ],
      explanation: 'Both payments fall on the same day and in the same money, so one of them is set against the other. The principal is never paid over.',
      correct: say(net > 0, x),
      errors: [
        err(say(net < 0, x), 'Turned the direction round.', `The ${gap > 0 ? 'reference' : 'fixed'} rate is higher, and it is paid by ${gap > 0 ? bank : who}.`, true),
        err(say(net > 0, year), 'Took the interest of a full year.', `Only ${days} of 365 days have passed.`),
        err(say(net > 0, interestFor(sum, Math.max(fixed, float) / 100, days)), 'Took one side of the swap alone.', 'What the other party owes on the same day is set against it.'),
        err(say(net < 0, year), 'Turned the direction round and took a full year.', `The difference is due for ${days} days, from the payer of the higher rate.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [, who, bank] = /^(.+?) has a swap with (.+?) on a notional/.exec(t) ?? [];
    const diff = grab(q, /pays ([\d.]+)% fixed/) - grab(q, /set at ([\d.]+)%/);
    const pay = (cr(q) * Math.abs(diff) * grab(q, /had (\d+) days/)) / 36_500;
    return `${diff > 0 ? who : bank} pays ${rupees(pay)}`;
  },
});

const interestWithLoan = figureTemplate({
  id: 'R08.interest-of-a-period-on-loan-and-swap',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(3, 12) * 5 * CRORE;
    const days = rng.pick([90, 91, 92, 181, 182, 184]);
    const fixed = rng.int(134, 160) * 5;
    const margin = rng.int(6, 30) * 5;
    const float = fixed + rng.int(4, 24) * 5 * (rng.bool() ? 1 : -1);
    const answer = interestFor(sum, (fixed + margin) / 100, days);
    const swap = netOfFixedPayer(sum, fixed / 100, float / 100, days);
    if (!firm(answer) || !firm(swap)) return null;
    const loan = interestFor(sum, (float + margin) / 100, days);
    const who = pickBorrower(rng);
    return {
      text: `${who} owes ${crores(sum)} at the reference rate + ${bps(margin)}. In a swap on the same sum, it pays ${bps(fixed)} fixed and receives the reference rate. For the period of ${days} days that ends today, the reference rate was set at ${bps(float)}. What do loan and swap cost ${who} together for this period?`,
      conventions: [DAYS_365, 'Interest and the net payment on the swap fall due today.', TO_RUPEE],
      hints: ['The interest on the loan is one part. What does the swap add or take off?', 'Does the height of the reference rate matter in the end?'],
      working: [
        { title: 'Loan', text: `${rupees(sum)} × ${bps(float + margin)} × ${days} ÷ 365 = ${rupees(loan)}` },
        { title: 'Swap', text: `${rupees(sum)} × ${bps(Math.abs(fixed - float))} × ${days} ÷ 365 = ${rupees(Math.abs(swap))}, ${swap > 0 ? 'to be paid' : 'received'}` },
        { title: 'Together', text: `${rupees(sum)} × ${bps(fixed + margin)} × ${days} ÷ 365 = ${rupees(answer)}` },
      ],
      explanation: `Whatever the reference rate is, the period costs ${bps(fixed)} + ${bps(margin)} = ${bps(fixed + margin)} a year. This was the aim of the swap.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(loan, 'Gave the interest on the loan alone.', `The swap ${swap > 0 ? 'costs' : 'brings'} ${rupees(Math.abs(swap))} on the same day.`),
        err(loan - swap, 'Turned the payment on the swap round.', `The fixed rate is ${swap > 0 ? 'higher' : 'lower'} than the reference rate, so ${who} ${swap > 0 ? 'pays' : 'receives'} the difference.`),
        err(interestFor(sum, fixed / 100, days), 'Forgot the margin of the loan.', `The lender still gets ${bps(margin)} above the reference rate.`),
        err((sum * (fixed + margin)) / 10_000, 'Took the interest of a full year.', `The period has ${days} days.`),
      ], 2),
    };
  },
  check: (q) => (cr(q) * (grab(q, /rate \+ ([\d.]+)%/) + grab(q, /pays ([\d.]+)% fixed/)) * grab(q, /period of (\d+) days/)) / 36_500,
});

const overnight = figureTemplate({
  id: 'R08.net-payment-with-a-compounded-overnight-rate',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(4, 16) * 25 * CRORE;
    const d = [rng.int(25, 34), rng.int(26, 34)] as [number, number];
    const third = rng.pick([91, 92]) - d[0] - d[1];
    const days = d[0] + d[1] + third;
    const start = rng.int(108, 132) * 5;
    const step = rng.int(3, 6) * 5 * (rng.bool() ? 1 : -1);
    const r = [start, start + step, start + 2 * step] as const;
    const mid = start + step;
    const fixed = mid + rng.int(3, 9) * 5;
    const net = (f: number, g: number) => sum * (interestFor(1, f / 100, days) - g);
    const g = compounded([[r[0] / 100, d[0]], [r[1] / 100, d[1]], [r[2] / 100, third]]);
    const answer = net(fixed, g);
    if (answer <= 0 || !firm(answer)) return null;
    const simple = r[0] * d[0] + r[1] * d[1] + r[2] * third;
    const bank = pickBank(rng);
    const who = pickBorrower(rng);
    return {
      text: `${who} pays ${bps(fixed)} fixed to ${bank} in a swap on ${crores(sum)} and receives an overnight reference rate. The overnight rate changed twice in the period that ends today, as the table shows. For the floating side, interest of each stretch is added to the principal before the interest of the next stretch is reckoned. How much does ${who} pay net?`,
      tables: [{ head: ['Stretch', 'Days', 'Overnight rate'], rows: [['First', `${d[0]}`, bps(r[0])], ['Second', `${d[1]}`, bps(r[1])], ['Third', `${third}`, bps(r[2])]] }],
      conventions: ['Year of 365 days. The fixed interest and the interest within each stretch are simple.', 'Do not round before the end. Round the answer to the nearest rupee.'],
      hints: ['How much does one rupee grow to over the three stretches?', 'The fixed side is simple interest for all the days.'],
      working: [
        { title: 'Growth of one rupee', text: `(1 + ${bps(r[0])} × ${d[0]} ÷ 365) × (1 + ${bps(r[1])} × ${d[1]} ÷ 365) × (1 + ${bps(r[2])} × ${third} ÷ 365) = ${dec(1 + g, 8)}` },
        { title: 'Floating side', text: `${rupees(sum)} × ${dec(g, 8)} = ${rupees(sum * g)}` },
        { title: 'Fixed side', text: `${rupees(sum)} × ${bps(fixed)} × ${days} ÷ 365 = ${rupees(interestFor(sum, fixed / 100, days))}` },
        { title: 'Net', text: `${rupees(interestFor(sum, fixed / 100, days))} − ${rupees(sum * g)} = ${rupees(answer)}` },
      ],
      explanation: 'A swap on an overnight rate pays interest on interest within the period. In practice the rate is added day by day. Here it changed only twice, and the stretches keep the sum short.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(net(fixed, simple / 3_650_000), 'Left out the interest on interest.', 'The floating side is compounded from stretch to stretch.'),
        err(net(fixed, interestFor(1, r[2] / 100, days)), 'Took the last overnight rate for all days.', 'Each rate holds for its own stretch only.'),
        err(net(fixed, interestFor(1, r[0] / 100, days)), 'Took the first overnight rate for all days.', 'Each rate holds for its own stretch only.'),
        err(net(fixed, compounded([[r[0] / 100, d[0]], [r[1] / 100, d[1]], [r[2] / 100, third]], 360)), 'Reckoned the floating side with a year of 360 days.', 'Both sides use a year of 365 days here.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [days, rates] = [column(q, 1), column(q, 2)];
    const g = days.reduce((a, d, i) => a * (1 + ((rates[i] as number) * d) / 36_500), 1) - 1;
    return cr(q) * ((grab(q, /pays ([\d.]+)% fixed/) * sumOf(days)) / 36_500 - g);
  },
});

// ---------------------------------------------------------------- c5

/** Discount factors of 1, 2, … periods from a gently sloping row of rates for a period. */
function drawFactors(rng: Rng, n: number, low: number, high: number): number[] {
  const slope = rng.pick([-0.1, 0, 0.1, 0.2]);
  const r = rng.int(low * 10, high * 10) / 10;
  return Array.from({ length: n }, (_, k) => four((1 + (r + slope * k) / 100) ** -(k + 1)));
}
const factorRows = (f: readonly number[], unit: string): Table => ({ head: ['Paid after', 'Discount factor'], rows: f.map((x, k) => [`${k + 1} ${unit}${k > 0 ? 's' : ''}`, f4(x)]) });

const swapValue = computedTextTemplate({
  id: 'R08.value-of-a-running-swap',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const n = rng.int(3, 4);
    const sum = rng.int(2, 10) * 10 * CRORE;
    const f = drawFactors(rng, n, 5.8, 8.2);
    const next = Math.round((1 / (f[0] as number) - 1) * 10_000 / 5) * 5 + rng.pick([-30, -20, 20, 30]);
    const fair = parRate(f) * 100;
    const fixed = Math.round(fair / 5) * 5 + rng.int(8, 24) * 5 * (rng.bool() ? 1 : -1);
    const pay = (sum * fixed) / 10_000;
    const get = (sum * next) / 10_000;
    const fix = fixedSide(sum, pay, f);
    const flo = floatingSide(sum, get, f[0] as number);
    const v = flo - fix;
    if (![fix, flo, v].every((x) => firm(x)) || Math.abs(v) < sum / 200) return null;
    const who = pickBorrower(rng);
    const say = (x: number) => `${x > 0 ? 'Gain' : 'Loss'} of ${rupees(Math.abs(x))}`;
    const known = get * (f[0] as number);
    return {
      text: `${who} pays ${bps(fixed)} fixed and receives the one-year reference rate in a swap on ${crores(sum)}. Payments are made once a year, and the last one is due in ${n} years. Today’s payment has just been made. The floating rate for the coming year was set at ${bps(next)} a few days ago, and market rates have moved since. The table shows the factors of today. What is the swap worth to ${who} today?`,
      tables: [factorRows(f, 'year')],
      conventions: ['Value each side like a bond that repays the principal at the end. Right after the next payment, the floating side is worth its principal.', 'Use the factors as given. Round only at the end, to the nearest rupee.'],
      hints: [`What are the fixed payments and the principal worth today?`, 'On the floating side, look one year ahead: what is it worth then, with the payment of that day?'],
      working: [
        { title: 'Fixed side', text: `${rupees(pay)} × ${f4(sumOf(f))} + ${rupees(sum)} × ${f4(f[n - 1] as number)} = ${rupees(fix)}` },
        { title: 'Floating side', text: `(${rupees(sum)} + ${rupees(get)}) × ${f4(f[0] as number)} = ${rupees(flo)}` },
        { title: `Worth to ${who}`, text: `${rupees(flo)} received less ${rupees(fix)} paid: a ${v > 0 ? 'gain' : 'loss'} of ${rupees(Math.abs(v))}` },
      ],
      explanation: `The payer of the fixed rate owes the fixed side and holds the floating one. New swaps would cost about ${bps(Math.round(fair))} fixed, so paying ${bps(fixed)} is ${v > 0 ? 'cheap' : 'dear'}.`,
      correct: say(v),
      errors: [
        err(say(-v), 'Turned the two sides round.', `${who} receives the floating side and pays the fixed one.`, true),
        err(say(sum * (f[0] as number) - fix), 'Left out the floating payment that is already known.', `In one year ${rupees(get)} comes in, on top of the principal.`),
        err(say(sum - fix), 'Took the floating side at its principal today.', `Its next payment is set at ${bps(next)}, while the factor of one year stands for ${bps((1 / (f[0] as number) - 1) * 10_000)}.`),
        err(say(known - pay * sumOf(f)), 'Left the principal out on both sides.', 'It is repaid at different times in the two bonds, so it does not cancel out here.'),
        err(say(get - pay), 'Took the net payment of the next year for the value.', `The swap has ${n} payments left, and each has to be discounted.`),
      ].filter((e) => !/ ₹ 0$/.test(e.value)),
    };
  },
  check(q) {
    const f = column(q);
    const P = cr(q);
    const v = P * (1 + grab(q, /set at ([\d.]+)%/) / 100) * (f[0] as number) - P * ((grab(q, /pays ([\d.]+)% fixed/) / 100) * sumOf(f) + (f[f.length - 1] as number));
    return `${v > 0 ? 'Gain' : 'Loss'} of ${rupees(Math.abs(v))}`;
  },
});

const floatValue = figureTemplate({
  id: 'R08.value-of-the-floating-side',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(4, 20) * 5 * CRORE;
    const half = rng.int(110, 160) * 5;
    const months = rng.int(1, 5);
    const market = half + rng.int(6, 20) * 5 * (rng.bool() ? 1 : -1);
    const next = (sum * half) / 20_000;
    const by = 1 + (market * months) / 120_000;
    const answer = (sum + next) / by;
    if (!firm(answer)) return null;
    return {
      text: `One side of a swap pays the six-month reference rate on ${crores(sum)}, twice a year. The next payment is due in ${months} month${months > 1 ? 's' : ''}. Its rate was set at ${bps(half)} a year when the period began. Money for ${months} month${months > 1 ? 's' : ''} now costs ${bps(market)} a year. What is the floating side worth today, taken as a bond that repays the principal at the end?`,
      conventions: ['A period of six months counts as half a year, and a month as one twelfth.', 'Discount with simple interest. Right after a payment, the floating side is worth its principal.', TO_RUPEE],
      hints: ['What will be paid on the next date, and what is the rest worth on that day?', 'Bring the sum of both back to today.'],
      working: [
        { title: 'Next payment', text: `${rupees(sum)} × ${bps(half)} ÷ 2 = ${rupees(next)}` },
        { title: 'Worth on that day', text: `${rupees(sum)} + ${rupees(next)} = ${rupees(sum + next)}` },
        { title: 'Worth today', text: `${rupees(sum + next)} ÷ (1 + ${bps(market)} × ${months} ÷ 12) = ${rupees(answer)}` },
      ],
      explanation: 'The later payments need no forecast. On the next date they will be set at the market rate of that day, so together with the principal they are then worth just the principal.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(sum / by, 'Left out the next payment.', `The holder still gets ${rupees(next)} for the period that is running.`),
        err(sum + next, 'Forgot to discount.', `The sum is due in ${months} month${months > 1 ? 's' : ''}, and not today.`),
        err((sum + 2 * next) / by, 'Took the interest of a full year.', 'The period has six months.'),
        err((sum + next) / (1 + market / 20_000), 'Discounted for six months.', `Only ${months} month${months > 1 ? 's' : ''} are left until the payment.`),
        err(sum + (next * (6 - months)) / 6, 'Added the interest for the time gone by.', 'Find the worth on the next date first, and then discount it.'),
      ], 2),
    };
  },
  check: (q) => (cr(q) * (1 + grab(q, /set at ([\d.]+)%/) / 200)) / (1 + (grab(q, /now costs ([\d.]+)%/) * grab(q, /due in (\d) month/)) / 1200),
});

const fairRate = figureTemplate({
  id: 'R08.fair-fixed-rate-of-a-new-swap',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const n = rng.int(3, 5);
    const f = drawFactors(rng, n, 5.6, 8.4);
    const last = f[n - 1] as number;
    const answer = parRate(f);
    const spot = (last ** (-1 / n) - 1) * 100;
    return {
      text: `A bank wants to quote a new swap for ${n} years with yearly payments, fixed against the one-year reference rate. The table gives the discount factors of today. Which fixed rate makes the swap worth nil to both parties?`,
      tables: [factorRows(f, 'year')],
      conventions: ['Use the factors as given. Leave out the margin of the bank. Round to two decimal places.'],
      hints: ['On the first day, the floating side is worth its principal, say 1.', 'The fixed payments and the principal at the end have to be worth 1 as well.'],
      working: [
        { title: 'Sum of the factors', text: `${f.map(f4).join(' + ')} = ${f4(sumOf(f))}` },
        { title: 'What the payments must be worth', text: `1 − ${f4(last)} = ${f4(1 - last)}` },
        { title: 'Fixed rate', text: `${f4(1 - last)} ÷ ${f4(sumOf(f))} = ${bps(answer * 100)}` },
      ],
      explanation: 'This is the coupon at which a new bond would sell at its face value. That is why the swap rate is close to the yield of good bonds of the same life.',
      answer,
      errors: keyed(rng, [
        err((1 - last) * 100 / n, 'Divided by the number of years.', 'The payments are due at different times, so divide by the sum of their factors.'),
        err((1 / sumOf(f)) * 100, 'Forgot that the principal comes back at the end.', `Only 1 − ${f4(last)} has to be covered by the payments.`),
        err(((1 - last) / sumOf(f.slice(0, -1))) * 100, 'Left the last factor out of the sum.', 'A fixed payment falls due in the last year too.'),
        err((1 - (f[0] as number)) * 100, 'Used the first year only.', `The swap runs for ${n} years.`),
        ...(Math.abs(spot - answer) > 0.03 ? [err(spot, 'Took the yearly rate for a single payment at the end.', 'A swap pays in every year, so all factors count.')] : []),
      ], 2),
    };
  },
  check(q) {
    const f = column(q);
    return (100 * (1 - (f[f.length - 1] as number))) / sumOf(f);
  },
});

const byDifference = computedTextTemplate({
  id: 'R08.sum-to-close-a-swap-early',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const sum = rng.int(4, 20) * 5 * CRORE;
    const n = rng.int(2, 5);
    const now = rng.int(130, 160) * 5;
    const gap = rng.int(8, 30) * 5 * (rng.bool() ? 1 : -1);
    const old = now + gap;
    const factor = roundTo((1 - (1 + now / 10_000) ** -n) / (now / 10_000), 3);
    const year = (sum * Math.abs(gap)) / 10_000;
    const v = year * factor;
    const who = pickBorrower(rng);
    const bank = pickBank(rng);
    const say = (own: boolean, x: number) => `${own ? who : bank} pays ${rupees(x)}`;
    const own = gap > 0;
    return {
      text: `${who} pays ${bps(old)} fixed to ${bank} in a swap on ${crores(sum)} and receives the reference rate. Today’s payments have been made, and ${n} yearly payments are left. For new swaps of ${n} years, the bank now asks ${bps(now)} fixed. The annuity factor for ${n} yearly payments is ${dec(factor, 3)}. The two agree to end the swap today. Who has to pay, and how much?`,
      conventions: ['A new swap at the rate of the day is worth nil. Leave out all fees.'],
      hints: ['Compare the old fixed rate with the one of today. Whom does the difference help?', 'The difference is saved or lost in each of the years left.'],
      working: [
        { title: 'Difference a year', text: `${crores(sum)} × ${bps(Math.abs(gap))} = ${rupees(year)}` },
        { title: 'Present value', text: `${rupees(year)} × ${dec(factor, 3)} = ${rupees(v)}` },
        { title: 'Who pays', text: own ? `${who} is freed from payments above the market, so it pays` : `${who} gives up payments below the market, so it is paid by ${bank}` },
      ],
      explanation: 'The floating sides of the old and the new swap are alike, so only the fixed rates differ. The party that would be better off without the swap has to pay for its end.',
      correct: say(own, v),
      errors: [
        err(say(!own, v), 'Turned the direction round.', `At ${bps(old)}, ${who} pays ${own ? 'more' : 'less'} than in a new swap.`, true),
        err(say(own, year * n), 'Added up the years without discounting.', 'Later payments are worth less today, so use the annuity factor.'),
        err(say(own, year), 'Took the difference of one year.', `There are ${n} payments left.`),
        err(say(!own, year * n), 'Turned the direction round and did not discount.', `${who} pays ${own ? 'more' : 'less'} than in a new swap, and later payments are worth less today.`),
      ],
    };
  },
  check(q) {
    const [, who, bank] = /^(.+?) pays [\d.]+% fixed to (.+?) in a swap/.exec(q.prompt.text) ?? [];
    const d = grab(q, /pays ([\d.]+)% fixed/) - grab(q, /asks ([\d.]+)% fixed/);
    return `${d > 0 ? who : bank} pays ${rupees(((cr(q) * Math.abs(d)) / 100) * grab(q, /payments is ([\d.]+)/))}`;
  },
});

// ---------------------------------------------------------------- c7

const premium = figureTemplate({
  id: 'R08.premium-of-a-period-for-protection',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(2, 16) * 5 * CRORE;
    const bp = rng.int(12, 60) * 5;
    const days = rng.pick([91, 92, 92]);
    const answer = protectionPremium(sum, bp, days);
    if (!firm(answer)) return null;
    return {
      text: `A fund has bought protection on bonds of ${pickBorrower(rng)} with a credit default swap on ${crores(sum)}. The spread is ${bp} basis points a year. Which premium is due for a quarter of ${days} days?`,
      conventions: ['The premium is reckoned like simple interest, for the exact days in a year of 365 days, and is paid at the end of the quarter.', BP_NOTE, TO_RUPEE],
      hints: [`${bp} basis points are how many per cent?`],
      working: [
        { title: 'A full year', text: `${rupees(sum)} × ${bps(bp)} = ${rupees((sum * bp) / 10_000)}` },
        { title: 'The quarter', text: `${rupees((sum * bp) / 10_000)} × ${days} ÷ 365 = ${rupees(answer)}` },
      ],
      explanation: 'The buyer pays this in every quarter until the contract ends or a credit event comes, whichever is first.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err((sum * bp) / 10_000, 'Took the premium of a full year.', `Only ${days} of 365 days are due.`),
        err((answer * 365) / 360, 'Reckoned with a year of 360 days.', 'The question asks for a year of 365 days.'),
        err(answer / 10, 'Lost a digit in turning basis points into per cent.', `${bp} basis points are ${bps(bp)}.`),
        err(protectionPremium(sum, bp, 90), 'Took 90 days for every quarter.', `This quarter has ${days} days.`),
        err((sum * bp) / 40_000, 'Took just a quarter of the yearly premium.', `The exact days count: ${days} ÷ 365.`),
      ], 2),
    };
  },
  check: (q) => (cr(q) * grab(q, /spread is (\d+) basis/) * grab(q, /quarter of (\d+) days/)) / (10_000 * 365),
});

const payout = figureTemplate({
  id: 'R08.cash-paid-after-a-credit-event',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(2, 24) * 5 * CRORE;
    const rec = rng.pick([20, 25, 30, 35, 40, 45, 55, 60]);
    const years = rng.int(1, 3);
    const bp = rng.int(20, 60) * 5;
    const answer = protectionPayment(sum, rec);
    const paid = (sum * bp * years) / 10_000;
    return {
      text: `${pickBorrower(rng)} fails to repay its bonds. A fund holds bonds of this company with a face value of ${crores(sum)} and has a credit default swap on the same amount, for which it paid ${bp} basis points a year for ${years} year${years > 1 ? 's' : ''}. After the default, the bonds are worth ${rec}% of face value. What does the seller of the protection pay if the contract is settled in cash?`,
      conventions: ['The failure to pay is a credit event under the contract. No premium is outstanding.'],
      hints: ['Which part of the face value is lost?'],
      working: [
        { title: 'Part that is lost', text: `100% − ${rec}% = ${100 - rec}%` },
        { title: 'Payment', text: `${crores(sum)} × ${100 - rec}% = ${rupees(answer)}` },
      ],
      explanation: `The fund keeps its bonds, which are worth ${rupees(sum - answer)}. Together with the payment this makes up the face value.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(sum - answer, 'Took the part that is recovered.', 'The fund still has this in its bonds. The seller pays for the rest.'),
        err(sum, 'Paid the full notional amount.', 'This would be due if the bonds were handed over to the seller.'),
        err(answer - paid, 'Took off the premiums of the past.', 'They were the price of the cover, and do not lower the payment.'),
        err(answer + paid, 'Added the premiums of the past.', 'They are not paid back.'),
      ], 2),
    };
  },
  check: (q) => (cr(q) * (100 - grab(q, /worth (\d+)% of face/))) / 100,
});

const TERMS_OF: readonly [string, string][] = [['cash', 'keeps the bonds'], ['physical', 'hands the bonds over']];
const settlement = computedTextTemplate({
  id: 'R08.what-each-party-has-after-settlement',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const sum = rng.int(2, 20) * 5 * CRORE;
    const rec = rng.pick([20, 30, 40, 60, 70]);
    const cash = rng.bool();
    const got = rng.pick([-10, 10]);
    const [way] = TERMS_OF[cash ? 0 : 1] as [string, string];
    const worth = (p: number) => crores((sum * p) / 100);
    const say = (sellerPays: number, sellerHas: number) => `Pays ${worth(sellerPays)}, ends with a loss of ${worth(sellerHas)}`;
    const later = rec + got;
    return {
      text: `A mutual fund has sold protection on ${crores(sum)} of bonds of ${pickBorrower(rng)}. The company goes bankrupt. On the day of settlement, the bonds are quoted at ${rec}% of face value. The contract provides for **${way} settlement**. A year later, the holders of the bonds get ${later}% of face value from the company in one final payment. What does the fund pay on the day of settlement, and how large is its loss in the end?`,
      conventions: ['Leave out the premiums and interest for the year.'],
      hints: ['Who holds the bonds after the settlement?', 'Whoever holds the bonds gets the final payment.'],
      working: [
        { title: 'Payment on the day', text: cash ? `${crores(sum)} × (100% − ${rec}%) = ${worth(100 - rec)}` : `The full ${crores(sum)}, against the bonds` },
        { title: 'Loss in the end', text: cash ? `The bonds stay with the buyer, so the loss is what was paid: ${worth(100 - rec)}` : `${crores(sum)} − ${worth(later)} from the company = ${worth(100 - later)}` },
      ],
      explanation: cash ? 'With cash settlement the matter is closed for the seller on that day. Later changes in the value of the bonds concern the holder.' : 'With physical settlement the seller becomes the holder of the bonds. What is recovered in the end decides the loss.',
      correct: cash ? say(100 - rec, 100 - rec) : say(100, 100 - later),
      errors: [
        err(cash ? say(100, 100 - later) : say(100 - rec, 100 - rec), 'Mixed up the two ways of settlement.', cash ? 'The bonds stay with the buyer of the protection.' : 'The buyer hands over the bonds and gets the full amount.', true),
        err(cash ? say(100 - rec, 100 - later) : say(100, 100 - rec), cash ? 'Gave the final payment to the seller.' : 'Took the price on the day for what is recovered.', cash ? 'It goes to the holder of the bonds.' : `The fund holds the bonds until the final payment of ${later}%.`),
        err(cash ? say(rec, rec) : say(100, 100), cash ? 'Paid the part that is recovered.' : 'Forgot what the bonds bring.', cash ? 'The seller pays for the part that is lost.' : `The fund gets ${worth(later)} from the company.`),
        err(cash ? say(100, 100 - rec) : say(100 - rec, 100 - later), cash ? 'Paid the full amount although the bonds stay with the buyer.' : 'Took off the price of the bonds from the payment.', cash ? 'Only the difference is paid in cash.' : 'The bonds are handed over, so the full amount is paid.'),
      ],
    };
  },
  check(q) {
    const N = cr(q);
    const w = (x: number) => crores((N * x) / 100);
    const later = grab(q, /bonds get (\d+)%/);
    const rec = grab(q, /quoted at (\d+)%/);
    return q.prompt.text.includes('**cash') ? `Pays ${w(100 - rec)}, ends with a loss of ${w(100 - rec)}` : `Pays ${w(100)}, ends with a loss of ${w(100 - later)}`;
  },
});

// ---------------------------------------------------------------- c8

const withProtection = figureTemplate({
  id: 'R08.loss-with-protection-for-a-part',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const face = rng.int(6, 20) * 5 * CRORE;
    const share = rng.pick([40, 50, 60, 80]);
    const cover = (face * share) / 100;
    if (cover % CRORE !== 0) return null;
    const rec = rng.pick([20, 25, 30, 40, 45, 55]);
    const bp = rng.int(16, 50) * 5;
    const years = rng.int(2, 4);
    const lossAll = protectionPayment(face, rec);
    const got = protectionPayment(cover, rec);
    const paid = (cover * bp * years) / 10_000;
    const answer = lossAll - got + paid;
    return {
      text: `An insurer holds bonds of ${pickBorrower(rng)} with a face value of ${crores(face)}. It bought protection on ${crores(cover)} of them at ${bp} basis points a year. After ${years} years, for which all premiums were paid, the company defaults and ${rec}% of face value is recovered. What has the insurer lost in all, counting the premiums?`,
      conventions: ['The contract is settled in cash. The bonds were bought at face value. Leave out the time value of money and the interest on the bonds.', BP_NOTE],
      hints: ['What is lost on all bonds?', 'What does the seller pay, and on which amount?', 'Do not forget the price of the protection.'],
      working: [
        { title: 'Loss on the bonds', text: `${crores(face)} × ${100 - rec}% = ${rupees(lossAll)}` },
        { title: 'Paid by the seller', text: `${crores(cover)} × ${100 - rec}% = ${rupees(got)}` },
        { title: 'Premiums', text: `${crores(cover)} × ${bps(bp)} × ${years} = ${rupees(paid)}` },
        { title: 'Lost in all', text: `${rupees(lossAll)} − ${rupees(got)} + ${rupees(paid)} = ${rupees(answer)}` },
      ],
      explanation: 'Protection on a part of the bonds covers that part only. The premium is lost in any case.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(lossAll - got, 'Left out the premiums.', `${rupees(paid)} was paid for the protection.`),
        err(lossAll - got - paid, 'Took the premiums off the loss.', 'They are a cost of the insurer, so they add to it.'),
        err(paid, 'Took all bonds for covered.', `Protection was bought on ${crores(cover)} only.`),
        err(lossAll + paid, 'Left out what the seller pays.', `The seller makes good ${rupees(got)}.`),
        err(lossAll - got + (face * bp * years) / 10_000, 'Reckoned the premium on all bonds.', `It is due on the notional amount of ${crores(cover)}.`),
      ], 2),
    };
  },
  check(q) {
    const [face, cover] = [cr(q, /face value of ₹ (\d+) crore/), cr(q, /protection on ₹ (\d+) crore/)];
    return ((face - cover) * (100 - grab(q, /and (\d+)% of face/))) / 100 + (cover * grab(q, /at (\d+) basis/) * grab(q, /After (\d) years/)) / 10_000;
  },
});

const chance = figureTemplate({
  id: 'R08.spread-that-covers-the-expected-loss',
  conceptId: 'c8',
  difficulty: 'complex',
  format: POINTS,
  build(rng) {
    const p = rng.int(8, 40) / 10;
    const [was, now] = rng.pick([[40, 20], [40, 25], [50, 30], [45, 20], [30, 45], [20, 40], [25, 50]] as const);
    const spread = p * (100 - was);
    const answer = p * (100 - now);
    if (!Number.isInteger(roundTo(spread, 6)) || !Number.isInteger(roundTo(answer, 6))) return null;
    const s = Math.round(spread);
    return {
      text: `Protection on ${pickBorrower(rng)} costs ${s} basis points a year. Sellers reckon with a recovery of ${was}% after a default. New facts about the pledged assets change the expected recovery to ${now}%, while the chance of a default stays as it was. Which spread now covers the expected loss?`,
      conventions: ['Take the spread as chance of default in a year × part of the face value that is lost. Leave out the time value of money and any pay for risk.', BP_NOTE],
      hints: ['Which chance of default lies behind the old spread?', 'Which part of the face value is lost now?'],
      working: [
        { title: 'Chance of default', text: `${bps(s)} ÷ ${100 - was}% = ${bps(p * 100)} a year` },
        { title: 'New spread', text: `${bps(p * 100)} × ${100 - now}% = ${bps(answer)}, or ${Math.round(answer)} basis points` },
      ],
      explanation: `The part that is lost goes from ${100 - was}% to ${100 - now}%, and the spread moves in step with it.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err((s * now) / was, 'Moved the spread in step with the recovery.', 'The seller pays for the part that is lost, and not for the part that is recovered.'),
        err((s * (100 - was)) / (100 - now), 'Turned the relation round.', `The part that is lost becomes ${now < was ? 'larger' : 'smaller'}, so the spread has to ${now < was ? 'rise' : 'fall'}.`),
        err(p * 100, 'Gave the chance of default.', `Multiply it by the part that is lost, ${100 - now}%.`),
        err(s * (1 + (was - now) / 100), 'Changed the spread by the change in the recovery.', `The part that is lost changes from ${100 - was}% to ${100 - now}%. Compare these two.`),
        err(p * now, 'Multiplied the chance by the recovery.', `The seller pays for the part that is lost, ${100 - now}%.`),
      ].map((e) => ({ ...e, value: Math.round(e.value) })), 2),
    };
  },
  check: (q) => (grab(q, /costs (\d+) basis/) / (100 - grab(q, /recovery of (\d+)%/))) * (100 - grab(q, /recovery to (\d+)%/)),
});

export const payTemplates: Template[] = [netPayment, interestWithLoan, overnight, swapValue, floatValue, fairRate, byDifference, premium, payout, settlement, withProtection, chance].map((t) => twoMarks(t as Template));
