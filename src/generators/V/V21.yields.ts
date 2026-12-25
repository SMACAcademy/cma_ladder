/** V21 templates on yields: to maturity by trial (c3), after tax (c3), by the short formula (c3), to the call, realised, and for one year (c4). */
import { annuityFactor, interpolatedRate, pvFactor } from '@/engine/finance/investment';
import { bondPrice, bondYield, couponsGrown, realisedYield, shortYield } from '@/engine/investment/bonds';
import type { Template } from '../api';
import {
  FACE, PERCENT, USE_FACTORS, YEARLY, YEARS, amounts, at, computedTextTemplate, dec, err, factorTable, factorText, figureTemplate, grab, keyed, near, patiently, percents, pickBuyer, pickIssuer,
  printedFactor, paise, rupees, twoMarks,
} from './V21.shared';

const three = factorText;
const p2 = (x: number): string => `${dec(x, 2)}%`;

// ---------------------------------------------------------------- c3

const byTrial = figureTemplate({
  id: 'V21.yield-to-maturity-half-yearly-by-trial',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const n = rng.int(3, 9);
    const m = 2 * n;
    const c = rng.int(6, 12);
    const low = rng.int(3, 7);
    const high = low + 1;
    const coupon = c * 5;
    const v = (i: number) => bondPrice(coupon, FACE, i, m, 3);
    const [v1, v2] = [v(low), v(high)];
    const price = near(v2 + (v1 - v2) * rng.pick([0.2, 0.25, 0.3, 0.35, 0.65, 0.7, 0.75, 0.8]));
    const half = interpolatedRate(low, v1 - price, high, v2 - price);
    if (price > 1180 || price < 780 || Math.abs(price - FACE) < 15 || c === 2 * low || c === 2 * high) return null;
    return {
      text: `A bond of ${pickIssuer(rng)} has a face value of ${rupees(FACE)} and a coupon rate of ${c}%, paid in two equal parts every half-year. It will be repaid at face value in ${n} years. Just after a coupon has been paid, it is quoted at ${rupees(price)}. Find its yield to maturity by trying ${low}% and ${high}% for each half-year and interpolating between them.`,
      tables: [factorTable([low, high], [m], [m], 'periods')],
      conventions: ['Give the yield as a yearly rate: twice the half-yearly one.', USE_FACTORS],
      hints: ['What is the bond worth at each of the two rates?', 'Between which of the two values does the quoted price lie, and how far from the first?'],
      working: [
        { title: `Value at ${low}%`, text: `${rupees(coupon)} × ${three(annuityFactor(low, m, 3))} + ${rupees(FACE)} × ${three(pvFactor(low, m, 3))} = ${paise(v1)}` },
        { title: `Value at ${high}%`, text: `${rupees(coupon)} × ${three(annuityFactor(high, m, 3))} + ${rupees(FACE)} × ${three(pvFactor(high, m, 3))} = ${paise(v2)}` },
        { title: 'Rate for a half-year', text: `${low}% + (${dec(v1, 2)} − ${price}) ÷ (${dec(v1, 2)} − ${dec(v2, 2)}) × 1% = ${dec(half, 3)}%` },
        { title: 'Yearly', text: `${dec(half, 3)}% × 2 = ${p2(2 * half)}` },
      ],
      explanation: `The price is ${price < FACE ? 'below' : 'above'} face value, so the yield must be ${price < FACE ? 'above' : 'below'} the coupon rate of ${c}%. The result passes this test.`,
      answer: 2 * half,
      errors: keyed(rng, [
        err(2 * (low + high - half), 'Measured the distance from the wrong end.', `${rupees(price)} is compared with the value at ${low}%, so the part is added to ${low}%.`),
        err(((1 + half / 100) ** 2 - 1) * 100, 'Compounded the two half-years.', 'This is the effective yearly rate. The question asks for twice the half-yearly rate.'),
        err(half, 'Gave the rate for a half-year.', 'A year has two half-years.'),
        err(((c * 10) / price) * 100, 'Gave the current yield.', `It leaves out the ${price < FACE ? 'gain' : 'loss'} on repayment.`),
      ], 2),
    };
  }, 30),
  check(q) {
    const [, low = NaN, high = NaN] = percents(q);
    const m = 2 * grab(q, /in (\d+) years/);
    const price = grab(q, /quoted at ₹ ([\d,]+\d)/);
    const [a, b] = [low, high].map((i) => 5 * at(percents(q), 0) * printedFactor(q, i, `each of ${m}`) + FACE * printedFactor(q, i, `after ${m}`)) as [number, number];
    return 2 * (low + ((a - price) / (a - b)) * (high - low));
  },
});

const afterTax = figureTemplate({
  id: 'V21.yield-after-tax-on-coupon-and-gain',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const n = rng.int(4, 9);
    const c = rng.int(6, 11);
    const price = rng.int(80, 94) * 10;
    const [t1, t2] = [rng.pick([20, 30]), rng.pick([10, 15, 20])];
    if (t1 === t2) return null;
    const coupon = (c * 10 * (100 - t1)) / 100;
    const gainTax = ((FACE - price) * t2) / 100;
    const back = FACE - gainTax;
    const exact = bondYield(price, coupon, back, n);
    const low = Math.floor(exact);
    const high = low + 1;
    const rateFor = (x: number, y: number) => {
      const [a, b] = [bondPrice(x, y, low, n, 3), bondPrice(x, y, high, n, 3)];
      return { a, b, y: interpolatedRate(low, a - price, high, b - price) };
    };
    const { a, b, y } = rateFor(coupon, back);
    if (low < 4 || y < low + 0.12 || y > high - 0.12) return null;
    return {
      text: `${pickBuyer(rng)} buys a bond of face value ${rupees(FACE)} for ${rupees(price)} and will hold it until it is repaid at face value in ${n} years. The coupon rate is ${c}%. ${t1}% tax is due on each coupon when it is paid, and ${t2}% on the gain when the bond is repaid. What is the yield to maturity after tax, found between ${low}% and ${high}%?`,
      tables: [factorTable([low, high], [n], [n])],
      conventions: [YEARLY, 'The tax rates are made up for this question.', USE_FACTORS, 'Interpolate between the two rates.'],
      hints: ['What is left of each coupon, and of the sum at the end?'],
      working: [
        { title: 'After tax', text: `Coupon ${rupees(c * 10)} × ${100 - t1}% = ${paise(coupon)}. Repayment ${rupees(FACE)} − (${rupees(FACE)} − ${rupees(price)}) × ${t2}% = ${paise(back)}` },
        { title: `Value at ${low}%`, text: `${paise(coupon)} × ${three(annuityFactor(low, n, 3))} + ${paise(back)} × ${three(pvFactor(low, n, 3))} = ${paise(a)}` },
        { title: `Value at ${high}%`, text: `${paise(coupon)} × ${three(annuityFactor(high, n, 3))} + ${paise(back)} × ${three(pvFactor(high, n, 3))} = ${paise(b)}` },
        { title: 'Yield', text: `${low}% + (${dec(a, 2)} − ${price}) ÷ (${dec(a, 2)} − ${dec(b, 2)}) × 1% = ${p2(y)}` },
      ],
      explanation: `Only the coupons and the gain are taxed. The buyer’s own ${rupees(price)} comes back free of tax. A holder who pays less tax on gains than on coupons gains from a low coupon and a low price.`,
      answer: y,
      errors: keyed(rng, [
        err(rateFor(coupon, FACE).y, 'Left out the tax on the gain.', `${t2}% of ${rupees(FACE - price)} is due when the bond is repaid.`),
        err(rateFor(coupon, (FACE * (100 - t2)) / 100).y, 'Taxed the whole sum repaid.', `Only the gain of ${rupees(FACE - price)} is taxed.`),
        err(rateFor(coupon, FACE - ((FACE - price) * t1) / 100).y, `Taxed the gain at ${t1}% as well.`, `The gain is taxed at ${t2}%.`),
        err(bondYield(price, c * 10, FACE, n), 'Gave the yield before tax.', 'Tax takes a part of each coupon and of the gain.'),
        err((bondYield(price, c * 10, FACE, n) * (100 - t1)) / 100, `Took ${t1}% off the yield before tax.`, `A part of the yield is a gain, which is taxed at ${t2}% and only at the end.`),
      ], 5),
    };
  }, 30),
  check(q) {
    const [c = NaN, t1 = NaN, t2 = NaN, low = NaN, high = NaN] = percents(q);
    const [n, price] = [grab(q, /in (\d+) years/), at(amounts(q), 1)];
    const [a, b] = [low, high].map((i) => c * (10 - t1 / 10) * printedFactor(q, i, `each of ${n}`) + (FACE - ((FACE - price) * t2) / 100) * printedFactor(q, i, `after ${n}`)) as [number, number];
    return high - ((price - b) / (a - b)) * (high - low);
  },
});

const yearsLeft = figureTemplate({
  id: 'V21.years-left-from-the-short-formula',
  conceptId: 'c3',
  difficulty: 'medium',
  format: YEARS,
  build: patiently((rng) => {
    const c = rng.int(5, 11);
    const price = rng.int(80, 98) * 10;
    const red = FACE + rng.pick([0, 0, 50, 100]);
    const y = rng.int(c + 1, 14);
    const average = (price + red) / 2;
    const gain = (y / 100) * average - c * 10;
    const n = (red - price) / gain;
    if (gain <= 0 || Math.abs(n * 2 - Math.round(n * 2)) > 1e-9 || n < 2 || n > 12) return null;
    const with_ = (base: number) => (red - price) / ((y / 100) * base - c * 10);
    return {
      text: `A bond of face value ${rupees(FACE)} pays a coupon of ${c}% a year and is repaid at ${red === FACE ? 'face value' : rupees(red)}. It now sells at ${rupees(price)}. A dealer has worked out its yield to maturity by the short formula and quotes ${y}%. How many years are left until it is repaid?`,
      conventions: ['Short formula: (coupon + gain ÷ years left) ÷ average of price and sum repaid.'],
      hints: ['How much must the holder earn in a year, on the average sum? Which part of it does the coupon bring?'],
      working: [
        { title: 'Average sum', text: `(${rupees(price)} + ${rupees(red)}) ÷ 2 = ${rupees(average)}` },
        { title: 'Earned in a year', text: `${rupees(average)} × ${y}% = ${paise((y / 100) * average)}, of which the coupon brings ${rupees(c * 10)} and the gain ${paise(gain)}` },
        { title: 'Years', text: `Whole gain ${rupees(red - price)} ÷ ${paise(gain)} = ${dec(n, 1)} years` },
      ],
      explanation: 'The formula spreads the gain evenly over the years left. So the whole gain divided by the gain of one year gives the time.',
      answer: n,
      errors: keyed(rng, [
        err(with_(price), 'Applied the yield to the price alone.', 'The short formula takes the average of price and sum repaid.'),
        err(with_(red), 'Applied the yield to the sum repaid.', 'The short formula takes the average of price and sum repaid.'),
        err((red - price) / (((y - c) / 100) * FACE), 'Took the difference between yield and coupon rate on the face value.', 'The yield is earned on the average sum, and the coupon rate on the face value.'),
        err((red - price) / ((y / 100) * average), 'Forgot the coupon.', `${rupees(c * 10)} of the yearly return comes from it.`),
        err(((red - price) * 2) / gain, 'Halved the gain of a year.', 'The average has been taken once already.'),
      ].filter((e) => e.value > 0 && Number.isFinite(e.value)), 3),
    };
  }, 200),
  check(q) {
    const [c = NaN, y = NaN] = percents(q);
    const price = grab(q, /sells at ₹ ([\d,]+\d)/);
    const red = Number(/repaid at ₹ ([\d,]+\d)/.exec(q.prompt.text)?.[1]?.replace(/,/g, '') ?? FACE);
    const n = (2 * (red - price)) / ((y / 100) * (price + red) - 20 * c);
    return Math.abs(shortYield(price, 10 * c, red, n) - y) < 1e-9 ? n : NaN;
  },
});

// ---------------------------------------------------------------- c4

const callOrEnd = computedTextTemplate({
  id: 'V21.the-lower-of-two-yields',
  conceptId: 'c4',
  difficulty: 'complex',
  build: patiently((rng) => {
    const n = rng.int(8, 15);
    const k = rng.int(2, 5);
    const c = rng.int(9, 13);
    const price = rng.pick([rng.int(103, 116), rng.int(103, 116), rng.int(88, 97)]) * 10;
    const call = FACE + rng.pick([20, 30, 40, 50, 60]);
    const [toCall, toEnd, wrongCall] = [shortYield(price, c * 10, call, k), shortYield(price, c * 10, FACE, n), shortYield(price, c * 10, FACE, k)];
    const current = (c * 1000) / price;
    if (Math.min(Math.abs(toCall - toEnd), Math.abs(wrongCall - Math.min(toCall, toEnd))) < 0.25 || toCall < 3 || wrongCall < 1) return null;
    const first = toCall < toEnd;
    const say = (x: number, what: string) => `${p2(x)}, the yield to ${what}`;
    return {
      text: `A bond of ${pickIssuer(rng)} pays ${c}% a year on its face value of ${rupees(FACE)}. It is repaid at face value in ${n} years, but the issuer may call it at ${rupees(call)} on one date, in ${k} years. The bond sells at ${rupees(price)}. A careful buyer wants to know the lower of the yield to call and the yield to maturity. Which one is it?`,
      conventions: [YEARLY, 'Use the short formula for both: (coupon + yearly share of gain or loss) ÷ average of price and sum received at the end.', 'Yields are rounded to two decimal places.'],
      hints: ['The two yields differ in two points: the sum received at the end, and the years until then.'],
      working: [
        { title: 'Yield to call', text: `(${rupees(c * 10)} ${call >= price ? '+' : '−'} ${rupees(Math.abs(call - price))} ÷ ${k}) ÷ ${rupees((call + price) / 2)} = ${p2(toCall)}` },
        { title: 'Yield to maturity', text: `(${rupees(c * 10)} ${FACE >= price ? '+' : '−'} ${rupees(Math.abs(FACE - price))} ÷ ${n}) ÷ ${rupees((FACE + price) / 2)} = ${p2(toEnd)}` },
      ],
      explanation: first
        ? `The buyer pays more than the call price. If the bond is called, this loss falls on ${k} years only, which makes the yield to call the lower one.`
        : price < FACE
          ? `The bond sells below both sums. A call brings the gain sooner, and more of it, so the yield to maturity is the lower one.`
          : `${call >= price ? 'A call would even bring a gain' : 'The call price is close to the price, so an early call costs little'}. The way down to face value weighs more here.`,
      correct: first ? say(toCall, 'call') : say(toEnd, 'maturity'),
      errors: [
        err(first ? say(toEnd, 'maturity') : say(toCall, 'call'), 'Took the higher yield.', 'The buyer cannot choose which of the two happens, so the careful figure is the lower one.', true),
        err(say(wrongCall, 'call'), 'Used the face value as the call price.', `On a call the holder gets ${rupees(call)}.`),
        err(`${p2(current)}, the current yield`, 'Left out the gain or loss at the end.', 'Coupon ÷ price is neither of the two yields.'),
      ],
    };
  }, 40),
  check(q) {
    const c = 10 * (percents(q)[0] as number);
    const [n, k] = [grab(q, /value in (\d+) years/), grab(q, /date, in (\d+) years/)];
    const [face = NaN, call = NaN, price = NaN] = amounts(q);
    const x = ((c + (call - price) / k) * 200) / (call + price);
    const y = ((c + (face - price) / n) * 200) / (face + price);
    return x < y ? `${p2(x)}, the yield to call` : `${p2(y)}, the yield to maturity`;
  },
});

const realised = figureTemplate({
  id: 'V21.realised-yield-with-coupons-placed-elsewhere',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const n = rng.pick([2, 4, 4]);
    const c = rng.int(7, 13);
    const price = rng.int(88, 108) * 10;
    if (price === FACE) return null;
    const ytm = bondYield(price, c * 10, FACE, n);
    const q = rng.pick([4, 5, 6, 7, 12, 13, 14, 15].filter((x) => Math.abs(x - ytm) > 2));
    const all = couponsGrown(c * 10, q, n);
    const end = all + FACE;
    const answer = realisedYield(price, end, n);
    const low = q < ytm;
    return {
      text: `${pickBuyer(rng)} buys a bond of face value ${rupees(FACE)} for ${rupees(price)}. It pays ${c}% a year and is repaid at face value in ${n} years. Each coupon is put into a deposit at ${q}% a year until the bond is repaid. At maturity, what has been the realised compound yield on the ${rupees(price)}?`,
      conventions: [YEARLY, 'Interest on the deposit is added once a year. Ignore tax.'],
      hints: ['How much is in hand on the last day, coupons and their interest included?', n === 4 ? 'The fourth root is the square root taken twice.' : 'Two years: take the square root.'],
      working: [
        { title: 'Coupons with interest', text: `${rupees(c * 10)} × (${Array.from({ length: n }, (_, i) => (n - 1 - i === 0 ? '1' : dec((1 + q / 100) ** (n - 1 - i), 4))).join(' + ')}) = ${paise(all)}` },
        { title: 'In hand at the end', text: `${paise(all)} + ${rupees(FACE)} = ${paise(end)}` },
        { title: 'Growth a year', text: `(${dec(end, 2)} ÷ ${price})^(1 ÷ ${n}) − 1 = ${p2(answer)}` },
      ],
      explanation: `The yield to maturity is ${p2(ytm)}. It would be earned only if each coupon could be placed at that same rate. At ${q}%, the holder ends with ${low ? 'less' : 'more'}.`,
      answer,
      errors: keyed(rng, [
        err(ytm, 'Gave the yield to maturity.', `It supposes that the coupons earn ${p2(ytm)} too. They earn ${q}%.`),
        err((end / price - 1) * (100 / n), `Divided the whole growth by ${n}.`, 'Interest earns interest, so a root is needed.'),
        err(realisedYield(price, FACE + n * c * 10, n), 'Left out what the coupons earn.', `They lie in a deposit at ${q}%.`),
        err(realisedYield(price, FACE + couponsGrown(c * 10, q, n) * (1 + q / 100), n), 'Gave every coupon one year of interest too many.', 'The last coupon comes on the last day and earns nothing.'),
        err(realisedYield(FACE, end, n), 'Measured the growth from the face value.', `${rupees(price)} were paid.`),
      ], 4),
    };
  },
  check(q) {
    const [c = NaN, r = NaN] = percents(q);
    const n = grab(q, /in (\d+) years/);
    let purse = 0;
    for (let y = 1; y <= n; y++) purse = purse * (1 + r / 100) + 10 * c;
    return ((purse + FACE) / grab(q, /for ₹ ([\d,]+\d)/)) ** (1 / n) * 100 - 100;
  },
});

const oneYear = figureTemplate({
  id: 'V21.return-for-one-year-on-a-bond-sold',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const n = rng.int(4, 12);
    const c = rng.int(6, 12);
    const y0 = rng.int(7, 12);
    const y1 = y0 + rng.pick([-2, -1, 1]);
    if (c === y0) return null;
    const price = near(bondPrice(c * 10, FACE, y0, n + 1));
    const [a, p] = [annuityFactor(y1, n, 3), pvFactor(y1, n, 3)];
    const sold = c * 10 * a + FACE * p;
    const answer = ((sold + c * 10 - price) / price) * 100;
    if (answer < 1.5) return null;
    return {
      text: `A year ago ${pickBuyer(rng)} bought a bond at a yield to maturity of ${y0}%, for ${rupees(price)}. The coupon rate on its face value of ${rupees(FACE)} is ${c}%, and one coupon has just been paid. The bond will be repaid at face value in ${n} years from now. Buyers now want ${y1}% a year, and the bond is sold at that yield. What return has the bond brought over this one year?`,
      tables: [factorTable([y0, y1].sort((x, z) => x - z), [n], [n])],
      conventions: ['Coupons are paid once a year.', USE_FACTORS],
      hints: ['At which price is it sold today?', 'The return holds a coupon and a change in price.'],
      working: [
        { title: 'Price today', text: `${rupees(c * 10)} × ${three(a)} + ${rupees(FACE)} × ${three(p)} = ${paise(sold)}` },
        { title: 'Earned', text: `Coupon ${rupees(c * 10)} ${sold >= price ? '+' : '−'} change in price ${paise(Math.abs(sold - price))} = ${paise(sold + c * 10 - price)}` },
        { title: 'Return', text: `${paise(sold + c * 10 - price)} ÷ ${rupees(price)} = ${p2(answer)}` },
      ],
      explanation: `At an unchanged yield the year would have brought ${y0}%. The ${y1 > y0 ? 'rise' : 'fall'} of the yield has ${y1 > y0 ? 'lowered' : 'raised'} the price, and this ${y1 > y0 ? 'took away from' : 'was added to'} the return.`,
      answer,
      errors: keyed(rng, [
        err(y0, 'Gave the yield at which the bond was bought.', `This is the return of the year only if the yield stays at ${y0}%.`),
        err(((c * 10) / price) * 100, 'Counted the coupon alone.', 'The price has changed as well.'),
        err(y1, 'Gave the yield of today.', 'It tells what the next holder can expect.'),
        err(((sold + c * 10 - price) / sold) * 100, 'Divided by the price of today.', `${rupees(price)} were invested.`),
        err(((sold - price) / price) * 100, 'Counted the change in price alone.', 'A coupon has been received too.'),
      ], 3),
    };
  }, 40),
  check(q) {
    const [, c = NaN, y1 = NaN] = percents(q);
    const n = grab(q, /in (\d+) years from now/);
    const paid = grab(q, /for ₹ ([\d,]+\d)/);
    return ((10 * c * (1 + printedFactor(q, y1, `each of ${n}`)) + FACE * printedFactor(q, y1, `after ${n}`)) / paid - 1) * 100;
  },
});

export const yieldTemplates: Template[] = [byTrial, afterTax, yearsLeft, callOrEnd, realised, oneYear].map((t) => twoMarks(t as Template));
