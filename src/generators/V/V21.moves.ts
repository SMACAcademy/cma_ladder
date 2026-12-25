/** V21 templates on how a price moves (c5) and on prices between two coupons (c6). */
import { accrued, bondPrice } from '@/engine/investment/bonds';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  FACE, PAISE, RUPEES, YEARLY, at, computedTextTemplate, dec, err, figureTemplate, grab, keyed, near, percents, pickBuyer, pickIssuer, paise, rupees, twoMarks,
} from './V21.shared';

const MONTHS = 'Count each month as 30 days and a half-year as 180 days.';

const pathToEnd = figureTemplate({
  id: 'V21.price-one-year-on-at-the-same-yield',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.int(4, 15);
    const y = rng.int(7, 13);
    const c = y + rng.pick([-5, -4, -3, -2, 2, 3, 4]);
    if (c < 4) return null;
    const price = near(bondPrice(c * 10, FACE, y, n));
    const answer = near(price * (1 + y / 100) - c * 10);
    const up = c < y;
    return {
      text: `A bond with a coupon rate of ${c}% on its face value of ${rupees(FACE)} is repaid at face value in ${n} years. At a yield to maturity of ${y}% it sells at ${rupees(price)}, just after a coupon has been paid. Suppose the yield stays at ${y}%. What will the price be in one year, just after the next coupon has been paid?`,
      conventions: [YEARLY, 'Round the answer to the nearest rupee.'],
      hints: [`The holder must earn ${y}% on ${rupees(price)}. Which part of it does the coupon bring?`],
      working: [
        { title: 'To be earned in the year', text: `${rupees(price)} × ${y}% = ${paise((price * y) / 100)}` },
        { title: 'Price in one year', text: `${rupees(price)} + ${paise((price * y) / 100)} − ${rupees(c * 10)} = ${rupees(answer)}` },
      ],
      explanation: `The price moves towards the face value without any change in the market. ${up ? 'Below face value it climbs a little more each year' : 'Above face value it falls a little more each year'}, and it reaches ${rupees(FACE)} on the last day.`,
      answer,
      errors: keyed(rng, [
        err(price, 'Left the price where it is.', 'With an unchanged yield, a price away from face value still moves towards it.'),
        err(near(price + (FACE - price) / n), 'Spread the way to face value evenly over the years.', `Then the holder would not earn just ${y}% in each year. The first steps are smaller than the last ones.`),
        err(near(price - (price * y) / 100 + c * 10), 'Moved the price the wrong way.', `The price goes towards face value, so it has to ${up ? 'rise' : 'fall'}.`),
        err(near(price * (1 + y / 100)), 'Did not take the coupon off.', 'Its holder has received it by then. The buyer in one year gets only what is left.'),
        err(FACE, 'Took the face value.', `It is reached only when the bond is repaid.`),
      ], 4),
    };
  },
  check: (q) => near((grab(q, /sells at ₹ ([\d,]+\d)/) * (100 + (percents(q)[1] as number))) / 100 - 10 * (percents(q)[0] as number)),
});

const NAMES = ['Bond J', 'Bond K', 'Bond L', 'Bond M'] as const;
const drop = (c: number, n: number, y: number) => 1 - bondPrice(c, 100, y + 1, n) / bondPrice(c, 100, y, n);
const mover = computedTextTemplate({
  id: 'V21.which-bond-moves-most',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const y = rng.int(7, 11);
    const [short, long] = [rng.int(2, 6), rng.int(11, 18)];
    const [low, high] = [rng.int(5, 7), rng.int(10, 14)];
    const most = rng.bool();
    const all = rng.shuffle([{ n: long, c: low }, { n: long, c: high }, { n: short, c: low }, { n: short, c: high }]);
    const fall = all.map((b) => drop(b.c, b.n, y));
    const pick = fall.indexOf(most ? Math.max(...fall) : Math.min(...fall));
    const right = at(all, pick);
    const wanted = most ? { n: long, c: low } : { n: short, c: high };
    if (right.n !== wanted.n || right.c !== wanted.c) return null;
    const name = (n: number, c: number) => at(NAMES, all.findIndex((b) => b.n === n && b.c === c));
    const [other, otherC] = most ? [short, high] : [long, low];
    return {
      text: `Four sound bonds are all priced to yield ${y}% a year. The market now wants ${y + 1}% on every one of them. Which bond loses the ${most ? 'largest' : 'smallest'} part of its price?`,
      tables: [{ head: ['Bond', 'Years left', 'Coupon rate'], rows: all.map((b, i) => [at(NAMES, i), String(b.n), `${b.c}%`]) }],
      conventions: ['Coupons are paid once a year. Each bond is repaid at face value. Compare the falls in per cent of the price.'],
      hints: ['On which bond does the holder wait longest for the money? Look at the years and at the coupon.'],
      working: all.map((b, i) => ({ title: at(NAMES, i), text: `${b.n} years, ${b.c}%: the price falls by ${dec(at(fall, i) * 100, 1)}%` })),
      explanation: `A longer life and a lower coupon both put more of the value into distant payments, and these react most to the rate. So the ${most ? 'long bond with the low coupon loses most' : 'short bond with the high coupon loses least'}.`,
      correct: at(NAMES, pick),
      errors: [
        err(name(right.n, otherC), 'Judged the coupon the wrong way round.', `With the same life, a ${most ? 'high' : 'low'} coupon makes the price ${most ? 'steadier, as more money comes early' : 'move more, as less money comes early'}.`, true),
        err(name(other, right.c), 'Judged the years the wrong way round.', `With the same coupon, the ${most ? 'shorter' : 'longer'} bond moves ${most ? 'less' : 'more'}.`),
        err(name(other, otherC), `Took the bond that moves ${most ? 'least' : 'most'}.`, 'Both its years and its coupon point the other way.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const y = percents(q)[0] as number;
    const falls = rows.map((r) => drop(Number(r[2]!.replace('%', '')), Number(r[1]), y));
    return rows[falls.indexOf(q.prompt.text.includes('largest') ? Math.max(...falls) : Math.min(...falls))]?.[0] ?? '';
  },
});

const quoted = figureTemplate({
  id: 'V21.quoted-price-from-the-sum-paid',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const lots = rng.int(2, 20);
    const face = lots * 1_00_000;
    const c = rng.pick([7.2, 8.1, 9, 9.9, 10.8]);
    const [months, days] = [rng.int(1, 5), rng.pick([0, 5, 10, 15, 20, 25])];
    const gone = 30 * months + days;
    const quote = rng.int(9_400, 10_600) / 100;
    const interest = accrued(c / 2, gone, 180);
    const paid = (face * (quote + interest)) / 100;
    if (Math.abs(paid - Math.round(paid)) > 1e-6 || Math.abs(quote - 100) < 0.5 || gone === 90) return null;
    return {
      text: `${pickBuyer(rng)} buys bonds of ${pickIssuer(rng)} with a face value of ${rupees(face)} and pays ${rupees(Math.round(paid))} for them in all. The coupon rate is ${c}%, paid in two equal parts every half-year. The last coupon was paid ${months} month${months > 1 ? 's' : ''}${days === 0 ? '' : ` and ${days} days`} ago. At which **clean price** for each ₹ 100 of face value was the deal struck?`,
      conventions: [MONTHS, 'Leave out brokerage and tax.'],
      hints: ['What did the buyer pay for each ₹ 100, and how much of it is interest that the seller has earned?'],
      working: [
        { title: 'Paid for each ₹ 100', text: `${rupees(Math.round(paid))} ÷ ${rupees(face)} × 100 = ₹ ${dec(quote + interest, 3)}` },
        { title: 'Interest since the last coupon', text: `${paise(c / 2)} × ${gone} ÷ 180 = ₹ ${dec(interest, 3)}` },
        { title: 'Clean price', text: `₹ ${dec(quote + interest, 3)} − ₹ ${dec(interest, 3)} = ${paise(quote)}` },
      ],
      explanation: 'The market quotes the clean price, which does not jump on the day of a coupon. The buyer pays the dirty price: clean price and interest earned so far.',
      answer: quote,
      errors: keyed(rng, [
        err(quote + interest, 'Gave the dirty price.', 'It still holds the interest that has built up since the last coupon.'),
        err(quote + interest - accrued(c / 2, 180 - gone, 180), 'Took off the interest for the days until the next coupon.', `The seller has earned the interest of the ${gone} days that have passed.`),
        err(quote + interest - 2 * interest, 'Used the coupon of a whole year for a half-year.', `In 180 days the bond earns ${paise(c / 2)} for each ₹ 100.`),
        err(quote + interest - c / 2, 'Took off the whole half-yearly coupon.', `Only ${gone} of 180 days have passed.`),
        err(quote + 2 * interest, 'Added the interest again.', 'It is in the sum paid already.'),
      ], 3),
    };
  },
  check(q) {
    const m = /paid (\d+) months?(?: and (\d+) days)? ago/.exec(q.prompt.text);
    const d = 30 * Number(m?.[1]) + Number(m?.[2] ?? 0);
    return (100 * grab(q, /pays ₹ ([\d,]+\d)/)) / grab(q, /value of ₹ ([\d,]+\d)/) - ((percents(q)[0] as number) * d) / 360;
  },
});

const between = figureTemplate({
  id: 'V21.clean-price-between-two-coupons',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = rng.pick([7, 8, 9, 10, 11, 12]);
    const y = c + rng.pick([-4, -3, 3, 4]);
    const n = rng.int(4, 12);
    const base = near(bondPrice(c * 5, FACE, y / 2, 2 * n));
    const gone = rng.pick([45, 60, 72, 108, 120, 135]);
    const interest = accrued(c * 5, gone, 180);
    const full = base * (1 + ((y / 200) * gone) / 180);
    const answer = full - interest;
    // The working is printed in paise, so its last line has to agree to the paisa.
    if (Math.abs(roundTo(full, 2) - roundTo(interest, 2) - roundTo(answer, 2)) > 0.001) return null;
    return {
      text: `On the day of the last coupon, just after it was paid, a bond of ${pickIssuer(rng)} was worth ${rupees(base)}, at a yield of ${y}% a year. It pays ${c}% a year on a face value of ${rupees(FACE)}, in two equal parts every half-year. Now ${gone} days have passed, and buyers still want ${y}%. At which clean price will it be quoted?`,
      conventions: ['A half-year has 180 days and takes half the yearly yield. Within a half-year, the full value grows by simple interest.', 'Give the price for one bond, to two decimal places.'],
      hints: ['First find what a buyer pays today in all.', 'Then take off what belongs to the seller as interest.'],
      working: [
        { title: 'Dirty price', text: `${rupees(base)} × (1 + ${dec(y / 200, 3)} × ${gone} ÷ 180) = ${paise(full)}` },
        { title: 'Interest since the last coupon', text: `${rupees(c * 5)} × ${gone} ÷ 180 = ${paise(interest)}` },
        { title: 'Clean price', text: `${paise(full)} − ${paise(interest)} = ${paise(answer)}` },
      ],
      explanation: `The dirty price climbs day by day and drops by the coupon when it is paid. The clean price takes only a small step from ${rupees(base)} towards the face value.`,
      answer,
      errors: keyed(rng, [
        err(full, 'Gave the dirty price.', 'A quote leaves out the interest that has built up.'),
        err(base - interest, `Took the interest off the value of ${gone} days ago.`, 'The value has grown since, as a buyer now waits less long.'),
        err(full + interest, 'Added the interest to the dirty price.', 'It is a part of the dirty price already.'),
        err(base * (1 + y / 200) - interest, 'Let the value grow for the whole half-year.', `Only ${gone} of 180 days have passed.`),
        err(full - c * 5, 'Took off the whole half-yearly coupon.', `The seller has earned only ${gone} of 180 days of it.`),
      ], 4),
    };
  },
  check(q) {
    const [y = NaN, c = NaN] = percents(q);
    const d = grab(q, /Now (\d+) days/) / 360;
    return (grab(q, /worth ₹ ([\d,]+\d)/) * (100 + y * d)) / 100 - 10 * c * d;
  },
});

export const moveTemplates: Template[] = [pathToEnd, mover, quoted, between].map((t) => twoMarks(t as Template));
