/** V21 templates on the price of a bond (c2): half-yearly coupons, zero coupons, coupons that step up, a perpetual bond, repayment in two parts, and the coupon for a wanted price. */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { bondPrice } from '@/engine/investment/bonds';
import type { Template } from '../api';
import {
  FACE, HALF_YEARLY, PERCENT, RUPEES, USE_FACTORS, YEARLY, at, dec, err, factorTable, factorText, figureTemplate, grab, keyed, near, percents, pickIssuer, printedFactor, paise, rupees, twoMarks,
} from './V21.shared';

const three = factorText;

const halfYearly = figureTemplate({
  id: 'V21.price-with-half-yearly-coupons',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.int(3, 9);
    const r = rng.pick([8, 10, 12, 14]);
    const c = r + rng.pick([-4, -3, -2, 2, 3]);
    const i = r / 2;
    const [a, p] = [annuityFactor(i, 2 * n, 3), pvFactor(i, 2 * n, 3)];
    const coupon = c * 5;
    const answer = near(coupon * a + FACE * p);
    return {
      text: `${pickIssuer(rng)} has a bond of face value ${rupees(FACE)} in the market. Its coupon rate is ${c}%, paid in two equal parts every half-year. It will be repaid at face value in ${n} years. Buyers want a yield of ${r}% a year on such bonds. What is it worth just after a coupon has been paid?`,
      tables: [factorTable([i, r], [n, 2 * n], [n, 2 * n], 'periods')],
      conventions: [HALF_YEARLY, USE_FACTORS, 'Round the answer to the nearest rupee.'],
      hints: ['How many half-years are left, and how much is paid in each of them?', 'Coupons and repayment take factors of the same rate and the same number of periods.'],
      working: [
        { title: 'One period', text: `Coupon ${rupees(c * 10)} ÷ 2 = ${rupees(coupon)}. Yield ${r}% ÷ 2 = ${i}%. Periods ${n} × 2 = ${2 * n}` },
        { title: 'Coupons', text: `${rupees(coupon)} × ${three(a)} = ${paise(coupon * a)}` },
        { title: 'Repayment', text: `${rupees(FACE)} × ${three(p)} = ${paise(FACE * p)}` },
        { title: 'Price', text: `${paise(coupon * a)} + ${paise(FACE * p)} = ${rupees(answer)}` },
      ],
      explanation: `The coupon rate of ${c}% is ${c < r ? 'below' : 'above'} the yield of ${r}%, so the bond is worth ${c < r ? 'less' : 'more'} than its face value.`,
      answer,
      errors: keyed(rng, [
        err(near(c * 10 * a + FACE * p), 'Counted a whole year’s coupon in every half-year.', `Each half-year brings only ${rupees(coupon)}.`),
        err(near(coupon * annuityFactor(i, n, 3) + FACE * pvFactor(i, n, 3)), `Used ${n} periods.`, `${n} years hold ${2 * n} half-years.`),
        err(near(coupon * annuityFactor(r, 2 * n, 3) + FACE * pvFactor(r, 2 * n, 3)), `Discounted each half-year at ${r}%.`, `${r}% is the rate for a year. A half-year takes ${i}%.`),
        err(near(coupon * a + FACE * pvFactor(i, n, 3)), `Discounted the repayment for ${n} periods only.`, `It comes after ${2 * n} half-years at ${i}% each.`),
        err(near(coupon * a), 'Left out the repayment.', 'The buyer also gets the face value at the end.'),
      ], 3),
    };
  },
  check(q) {
    const [c = NaN, r = NaN] = percents(q);
    const m = 2 * grab(q, /in (\d+) years/);
    return near((FACE * c * printedFactor(q, r / 2, `each of ${m}`)) / 200 + FACE * printedFactor(q, r / 2, `after ${m}`));
  },
});

const zero = figureTemplate({
  id: 'V21.price-of-a-zero-compounded-half-yearly',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.int(3, 9);
    const r = rng.pick([6, 8, 10, 12, 14]);
    const i = r / 2;
    const face = rng.pick([1_000, 5_000, 10_000, 20_000]);
    const f = pvFactor(i, 2 * n, 3);
    const answer = near(face * f);
    return {
      text: `A bond of ${pickIssuer(rng)} pays no interest. Its holder gets ${rupees(face)} at the end of ${n} years, and nothing before. What should a buyer pay who wants a yield of ${r}% a year?`,
      tables: [factorTable([i, r], [], [n, 2 * n], 'periods')],
      conventions: ['Yields on bonds with and without coupons are quoted alike here: a yearly rate compounded half-yearly.', USE_FACTORS],
      hints: ['How many half-years does the buyer wait?'],
      working: [
        { title: 'One period', text: `${r}% ÷ 2 = ${i}% for each of ${2 * n} half-years` },
        { title: 'Price', text: `${rupees(face)} × ${three(f)} = ${rupees(answer)}` },
      ],
      explanation: `The whole return is the gap between ${rupees(answer)} and ${rupees(face)}. No coupon has to be placed again, so a buyer who holds the bond to its end knows the return from the first day.`,
      answer,
      errors: keyed(rng, [
        err(near(face * pvFactor(r, n, 3)), `Discounted ${n} years at ${r}%, once a year.`, 'The yield is compounded half-yearly, even if the bond pays no coupon.'),
        err(near(face * pvFactor(i, n, 3)), `Used ${i}% for ${n} periods.`, `At ${i}% the period is a half-year, and there are ${2 * n} of them.`),
        err(near(face * pvFactor(r, 2 * n, 3)), `Used ${r}% for ${2 * n} periods.`, `A half-year takes only half of ${r}%.`),
        err(near(face / (1 + (r * n) / 100)), 'Used simple interest.', 'The gain of each half-year earns a yield itself.'),
      ], 3),
    };
  },
  check: (q) => near(at([...q.prompt.text.matchAll(/₹ ([\d,]+\d)/g)].map((m) => Number(m[1]!.replace(/,/g, ''))), 0) * printedFactor(q, (percents(q)[0] as number) / 2, `after ${2 * grab(q, /end of (\d+) years/)}`)),
});

const stepUp = figureTemplate({
  id: 'V21.price-of-a-bond-with-rising-coupons',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, n] = rng.pick([[2, 5], [2, 6], [3, 5], [3, 7], [3, 8], [4, 7], [4, 6]] as const);
    const c1 = rng.int(5, 8);
    const c2 = c1 + rng.pick([2, 3, 4]);
    const r = rng.int(8, 12);
    const red = FACE + rng.pick([0, 50, 100]);
    const [fa, fn, p] = [annuityFactor(r, a, 3), annuityFactor(r, n, 3), pvFactor(r, n, 3)];
    const worth = (x: number, y: number, z: number) => near(x + y + z);
    const answer = worth(c1 * 10 * fa, c2 * 10 * (fn - fa), red * p);
    const wrongEnd = red === FACE ? near(red * p) : 0;
    return {
      text: `A bond of ${pickIssuer(rng)} has a face value of ${rupees(FACE)}. It pays ${c1}% a year for the first ${a} years and ${c2}% a year from then on. It is repaid at ${red === FACE ? 'face value' : rupees(red)} after ${n} years in all. What is it worth to a buyer who wants ${r}% a year?`,
      tables: [factorTable([r], [a, n - a, n].filter((x, j, xs) => xs.indexOf(x) === j), [n])],
      conventions: [YEARLY, USE_FACTORS, 'Round the answer to the nearest rupee.'],
      hints: [`Which factor stands for the years ${a + 1} to ${n}?`],
      working: [
        { title: `Years 1 to ${a}`, text: `${rupees(c1 * 10)} × ${three(fa)} = ${paise(c1 * 10 * fa)}` },
        { title: `Years ${a + 1} to ${n}`, text: `${rupees(c2 * 10)} × (${three(fn)} − ${three(fa)}) = ${paise(c2 * 10 * (fn - fa))}` },
        { title: 'Repayment', text: `${rupees(red)} × ${three(p)} = ${paise(red * p)}` },
        { title: 'Price', text: rupees(answer) },
      ],
      explanation: 'A bond is worth its payments, each discounted from its own date. A step in the coupon only splits the coupons into two groups.',
      answer,
      errors: keyed(rng, [
        err(worth(c1 * 10 * fa, c2 * 10 * annuityFactor(r, n - a, 3), red * p), `Took the plain factor for ${n - a} years for the higher coupons.`, `This values them at the end of year ${a}. They lie ${a} years further off.`),
        err(worth(0, c2 * 10 * fn, red * p), 'Let the higher coupon run from the first year.', `It starts in year ${a + 1}.`),
        err(worth(0, c1 * 10 * fn, red * p), 'Let the lower coupon run to the end.', `From year ${a + 1} on the bond pays ${rupees(c2 * 10)}.`),
        ...(wrongEnd === 0 ? [err(worth(c1 * 10 * fa, c2 * 10 * (fn - fa), FACE * p), 'Took the repayment at face value.', `The holder gets ${rupees(red)} at the end.`)] : []),
        err(worth(c1 * 10 * fa, c2 * 10 * fn, red * p), 'Counted the higher coupon for all years on top of the lower one.', `In the first ${a} years only the lower coupon is paid.`),
      ], 3),
    };
  },
  check(q) {
    const [c1 = NaN, c2 = NaN, r = NaN] = percents(q);
    const [a, n] = [grab(q, /first (\d+) years/), grab(q, /after (\d+) years/)];
    const red = /repaid at ₹ ([\d,]+\d)/.exec(q.prompt.text)?.[1]?.replace(/,/g, '');
    const [fa, fn] = [printedFactor(q, r, `each of ${a}`), printedFactor(q, r, `each of ${n}`)];
    return near(10 * c2 * fn - 10 * (c2 - c1) * fa + Number(red ?? FACE) * printedFactor(q, r, `after ${n}`));
  },
});

const perpetual = figureTemplate({
  id: 'V21.perpetual-bond-with-a-later-step',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([3, 4, 5, 6, 10]);
    const r = rng.pick([8, 10, 12]);
    const c1 = r + rng.pick([-3, -2, -1]);
    const c2 = c1 + rng.pick([2, 3, 4]);
    const [a, p] = [annuityFactor(r, n, 3), pvFactor(r, n, 3)];
    const later = (c2 * 10 * 100) / r;
    const answer = near(c1 * 10 * a + later * p);
    return {
      text: `A bond of ${pickIssuer(rng)} is never repaid. On its face value of ${rupees(FACE)} it pays ${c1}% a year for ${n} years, and ${c2}% a year from year ${n + 1} on, for ever. The issuer has no right to call it. What is the bond worth at a required yield of ${r}% a year?`,
      tables: [factorTable([r], [n], [n, n + 1])],
      conventions: [YEARLY, USE_FACTORS, 'Round the answer to the nearest rupee.'],
      hints: [`What is a payment of ${rupees(c2 * 10)} for ever worth, one year before its first date?`],
      working: [
        { title: `Years 1 to ${n}`, text: `${rupees(c1 * 10)} × ${three(a)} = ${paise(c1 * 10 * a)}` },
        { title: `From year ${n + 1}, at the end of year ${n}`, text: `${rupees(c2 * 10)} ÷ ${r}% = ${paise(later)}` },
        { title: 'The same today', text: `${paise(later)} × ${three(p)} = ${paise(later * p)}` },
        { title: 'Price', text: rupees(answer) },
      ],
      explanation: `Payment ÷ yield gives the value one year before the first of the payments. The first coupon of ${rupees(c2 * 10)} comes at the end of year ${n + 1}, so the value stands at the end of year ${n}.`,
      answer,
      errors: keyed(rng, [
        err(near(c1 * 10 * a + later * pvFactor(r, n + 1, 3)), `Discounted the later part for ${n + 1} years.`, `Payment ÷ yield stands one year before the first payment, at the end of year ${n}.`),
        err(near(c1 * 10 * a + later), 'Did not discount the later part.', `It is a value at the end of year ${n}, and not of today.`),
        err(near(later), `Let the higher coupon run from today.`, `For ${n} years the bond pays only ${c1}%.`),
        err(near((c1 * 1000) / r), 'Let the first coupon run for ever.', `From year ${n + 1} on it is ${c2}%.`),
        err(near(c1 * 10 * a + FACE * p), 'Added a repayment of the face value.', 'This bond is never repaid.'),
      ], 3),
    };
  },
  check(q) {
    const [c1 = NaN, c2 = NaN, r = NaN] = percents(q);
    const n = grab(q, /a year for (\d+) years/);
    return near(10 * c1 * printedFactor(q, r, `each of ${n}`) + (1000 * c2 * printedFactor(q, r, `after ${n}`)) / r);
  },
});

const couponFor = figureTemplate({
  id: 'V21.coupon-that-brings-the-wanted-price',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const n = rng.int(4, 10);
    const r = rng.int(8, 13);
    const price = FACE + rng.pick([-60, -50, -40, -20, 0, 30, 50]);
    const red = FACE + rng.pick([0, 50, 100]);
    if (price === FACE && red === FACE) return null;
    const [a, p] = [annuityFactor(r, n, 3), pvFactor(r, n, 3)];
    const coupon = (want: number, back: number) => (want - back * p) / a / 10;
    const answer = coupon(price, red);
    if (answer < 3) return null;
    return {
      text: `${pickIssuer(rng)} plans bonds of face value ${rupees(FACE)} for ${n} years, to be repaid at ${red === FACE ? 'face value' : rupees(red)}. Investors want ${r}% a year on bonds of this quality. The company wants to receive ${rupees(price)} for each bond. Which coupon rate, on face value, must it offer?`,
      tables: [factorTable([r], [n], [n])],
      conventions: [YEARLY, USE_FACTORS],
      hints: ['Take the present value of the repayment off the wanted price. What must the coupons be worth?'],
      working: [
        { title: 'Repayment today', text: `${rupees(red)} × ${three(p)} = ${paise(red * p)}` },
        { title: 'Left for the coupons', text: `${rupees(price)} − ${paise(red * p)} = ${paise(price - red * p)}` },
        { title: 'Coupon', text: `${paise(price - red * p)} ÷ ${three(a)} = ${paise(answer * 10)}, which is ${dec(answer, 2)}% of ${rupees(FACE)}` },
      ],
      explanation: `The buyers get their ${r}% in any case. The company can only choose in which form it pays: as a higher coupon, a lower price or a larger repayment.`,
      answer,
      errors: keyed(rng, [
        err(r, 'Offered just the yield that investors want.', `That fits only a bond sold and repaid at face value.`),
        ...(red === FACE ? [err(((r / 100) * price) / 10, 'Took the yield on the price as the coupon.', 'The gain or loss on repayment is a part of the yield.')] : [err(coupon(price, FACE), 'Took the repayment at face value.', `The company pays back ${rupees(red)}.`)]),
        err(coupon(FACE, red), 'Set the price at face value.', `The company wants to receive ${rupees(price)}.`),
        err((r / 100) * price / 10 - (red - price) / n / 10, 'Took off a yearly share of the gain without discounting.', 'The gain comes in one sum at the end, so it has to be discounted.'),
        err(coupon(2 * FACE - price, red), price < FACE ? 'Added the discount to face value.' : 'Took the premium off face value.', `The price is ${rupees(price)}.`),
      ], 3),
    };
  },
  check(q) {
    const r = percents(q)[0] as number;
    const n = grab(q, /for (\d+) years/);
    const red = /repaid at ₹ ([\d,]+\d)/.exec(q.prompt.text)?.[1]?.replace(/,/g, '');
    // The coupon that solves price = coupon × annuity + repayment × factor.
    const x = (grab(q, /receive ₹ ([\d,]+\d)/) - Number(red ?? FACE) * printedFactor(q, r, `after ${n}`)) / printedFactor(q, r, `each of ${n}`);
    return Math.abs(bondPrice(x, Number(red ?? FACE), r, n, 3) - grab(q, /receive ₹ ([\d,]+\d)/)) < 1e-6 ? x / 10 : NaN;
  },
});

const twoParts = figureTemplate({
  id: 'V21.price-of-a-bond-repaid-in-two-parts',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.int(4, 8);
    const r = rng.int(8, 13);
    const c = r + rng.pick([-4, -3, -2, 2, 3]);
    const [half, full] = [FACE / 2, c * 10];
    const [a, an] = [annuityFactor(r, n - 1, 3), annuityFactor(r, n, 3)];
    const [p, pn] = [pvFactor(r, n - 1, 3), pvFactor(r, n, 3)];
    const last = half + full / 2;
    const answer = near(full * a + half * p + last * pn);
    return {
      text: `A bond of ${pickIssuer(rng)} has a face value of ${rupees(FACE)} and a coupon rate of ${c}%. Half of the face value is repaid at the end of year ${n - 1}, the other half at the end of year ${n}. What is the bond worth to a buyer who wants ${r}% a year?`,
      tables: [factorTable([r], [n - 1, n], [n - 1, n])],
      conventions: [YEARLY, 'The coupon rate applies to the part of the face value that is still owed during the year.', USE_FACTORS, 'Round the answer to the nearest rupee.'],
      hints: [`How much is still owed during year ${n}, and which coupon does it bring?`],
      working: [
        { title: `Coupons of years 1 to ${n - 1}`, text: `${rupees(full)} × ${three(a)} = ${paise(full * a)}` },
        { title: `First half, end of year ${n - 1}`, text: `${rupees(half)} × ${three(p)} = ${paise(half * p)}` },
        { title: `Second half and last coupon, end of year ${n}`, text: `(${rupees(half)} + ${rupees(half)} × ${c}%) × ${three(pn)} = ${rupees(last)} × ${three(pn)} = ${paise(last * pn)}` },
        { title: 'Price', text: rupees(answer) },
      ],
      explanation: `After year ${n - 1} only ${rupees(half)} is still owed, so the last coupon is half of the others. A bond that is repaid in parts is priced like any other: write down each payment with its date, and discount it from there.`,
      answer,
      errors: keyed(rng, [
        err(near(full * an + half * p + half * pn), 'Paid the last coupon on the whole face value.', `During year ${n} only ${rupees(half)} is still owed.`),
        err(near(full * an + FACE * pn), `Repaid the whole bond at the end of year ${n}.`, `Half of it comes back a year earlier, and the last coupon shrinks.`),
        err(near(full * a + FACE * p), `Repaid the whole bond at the end of year ${n - 1}.`, `Half of it is repaid a year later, with one more coupon.`),
        err(near(full * a + half * p + half * pn), 'Left out the last coupon.', `The half that is still owed earns ${c}% in year ${n}.`),
        err(near(full * a + last * pn), 'Left out the first repayment.', `${rupees(half)} is paid at the end of year ${n - 1}.`),
      ], 3),
    };
  },
  check(q) {
    const [c = NaN, r = NaN] = percents(q);
    const n = grab(q, /other half at the end of year (\d+)/);
    // The first half is a bond of its own that ends a year earlier.
    const part = (m: number) => 5 * c * printedFactor(q, r, `each of ${m}`) + 500 * printedFactor(q, r, `after ${m}`);
    return near(part(n - 1) + 5 * c * (printedFactor(q, r, `each of ${n - 1}`) + printedFactor(q, r, `after ${n}`)) + 500 * printedFactor(q, r, `after ${n}`));
  },
});

export const priceTemplates: Template[] = [halfYearly, zero, stepUp, perpetual, twoParts, couponFor].map((t) => twoMarks(t as Template));
