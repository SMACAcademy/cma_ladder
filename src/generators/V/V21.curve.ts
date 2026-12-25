/** V21 templates on spot and forward rates (c7) and on what the yield curve says (c8). */
import { pvFactor } from '@/engine/finance/investment';
import { forwardRate, nextFactor, worthAtSpots, yieldOf } from '@/engine/investment/bonds';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { FACE, PERCENT, at, computedTextTemplate, dec, err, factorText, figureTemplate, grab, keyed, near, patiently, percents, pickBuyer, pickIssuer, paise, rupees, twoMarks } from './V21.shared';

const p2 = (x: number): string => `${dec(x, 2)}%`;
const SPOT = 'Spot rates are yearly rates, compounded once a year, on sums due in one payment.';
/** Two different rates between 6% and 11%, in tenths, the second above or below the first. */
function pairOf(rng: Rng, far = 14): [number, number] {
  const a = rng.int(60, 100) / 10;
  return [a, roundTo(a + (rng.pick([-1, 1, 1]) * rng.int(5, far)) / 10, 1)];
}

const hidden = figureTemplate({
  id: 'V21.rate-hidden-in-two-spot-rates',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [s1, s2] = pairOf(rng);
    const f = forwardRate(s1, 1, s2, 2);
    return {
      text: `Government bonds without coupons yield ${s1}% a year if they run for one year, and ${s2}% a year if they run for two. Which one-year rate, starting one year from now, is hidden in these two rates?`,
      conventions: [SPOT],
      hints: ['₹ 100 for two years, or for one year and then for another one: the final sums must agree.'],
      working: [
        { title: '₹ 1 for two years', text: `${dec(1 + s2 / 100, 3)}² = ${dec((1 + s2 / 100) ** 2, 6)}` },
        { title: 'Growth in year 2', text: `${dec((1 + s2 / 100) ** 2, 6)} ÷ ${dec(1 + s1 / 100, 3)} = ${dec(1 + f / 100, 5)}` },
        { title: 'Forward rate', text: p2(f) },
      ],
      explanation: `The two-year rate is a kind of average of the first and the second year. As the first year brings ${s1}%, the second must bring ${s2 > s1 ? 'more' : 'less'} than ${s2}%.`,
      answer: f,
      errors: keyed(rng, [
        err(s2, 'Gave the two-year rate.', 'It holds for each of two years from today on, and not for the second year alone.'),
        err((s1 + s2) / 2, 'Took the average of the two rates.', 'The two-year rate is itself an average, of year 1 and year 2.'),
        err(((1 + s2 / 100) ** 2 - 1) * 100, 'Gave the growth over both years.', `Divide by the growth of the first year.`),
        err(s1 - (s2 - s1), 'Went from the one-year rate in the wrong direction.', `A two-year rate ${s2 > s1 ? 'above' : 'below'} the one-year rate points to a ${s2 > s1 ? 'higher' : 'lower'} rate in year 2.`),
        err(s2 + 2 * (s2 - s1), 'Added the difference once too often.', 'The final sums do not agree at this rate.'),
      ], 4),
    };
  },
  check(q) {
    const [s1 = NaN, s2 = NaN] = percents(q);
    return ((1 + s2 / 100) ** 2 / (1 + s1 / 100) - 1) * 100;
  },
});

const later = figureTemplate({
  id: 'V21.two-year-rate-that-starts-later',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [from, to] = rng.pick([[1, 3], [2, 4], [3, 5]] as const);
    const [a, b] = pairOf(rng);
    const f = forwardRate(a, from, b, to);
    const total = ((1 + b / 100) ** to / (1 + a / 100) ** from - 1) * 100;
    return {
      text: `${pickIssuer(rng)} will need money for two years, starting ${from === 1 ? 'one year' : `${from} years`} from now. The spot rate for ${from} ${from === 1 ? 'year' : 'years'} is ${a}% and that for ${to} years is ${b}%. Which yearly rate for this later loan is in line with the two spot rates?`,
      conventions: [SPOT, `Leave out the margin that a lender would add. The rate asked for is a yearly rate over the two years.`],
      hints: [`Divide the growth over ${to} years by the growth over the first ${from === 1 ? 'year' : `${from} years`}.`, 'How many years does the result cover?'],
      working: [
        { title: `Growth over ${to} years`, text: `${dec(1 + b / 100, 3)}^${to} = ${dec((1 + b / 100) ** to, 5)}` },
        { title: `Growth over ${from} ${from === 1 ? 'year' : 'years'}`, text: from === 1 ? dec(1 + a / 100, 3) : `${dec(1 + a / 100, 3)}^${from} = ${dec((1 + a / 100) ** from, 5)}` },
        { title: 'Growth over the last two years', text: `${dec((1 + b / 100) ** to, 5)} ÷ ${dec((1 + a / 100) ** from, 5)} = ${dec(1 + total / 100, 5)}` },
        { title: 'A year', text: `√${dec(1 + total / 100, 5)} − 1 = ${p2(f)}` },
      ],
      explanation: 'A lender could borrow for the shorter time and lend for the longer one today. This gives just the forward rate, so no other rate can last between dealers without costs.',
      answer: f,
      errors: keyed(rng, [
        err(total, 'Gave the growth over both years.', 'It covers two years. Take the square root for one.'),
        err(total / 2, 'Halved the growth over both years.', 'Interest of the first year earns interest in the second, so take the square root.'),
        err(b, `Gave the rate for ${to} years.`, `It covers the first ${from === 1 ? 'year' : `${from} years`} as well.`),
        err((a + b) / 2, 'Took the average of the two rates.', `The rate for ${to} years already holds the earlier time.`),
        err(((1 + b / 100) ** 2 / (1 + a / 100) - 1) * 100, 'Worked as if the rates were for one and two years.', `They belong to ${from} and ${to} years.`),
      ].filter((_, i) => i !== 1 || total / 2 - f > 0.1), 1),
    };
  },
  check(q) {
    const m = /spot rate for (\d) years? is ([\d.]+)% and that for (\d) years is ([\d.]+)%/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number, number];
    return (Math.sqrt((1 + m[3] / 100) ** m[2] / (1 + m[1] / 100) ** m[0]) - 1) * 100;
  },
});

const twoBonds = figureTemplate({
  id: 'V21.rate-of-year-two-from-two-bonds',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const [s1, s2] = pairOf(rng, 12);
    const c = rng.int(6, 13);
    const one = roundTo(100 / (1 + s1 / 100), 2);
    const two = near(worthAtSpots([c * 10, FACE + c * 10], [s1, s2]));
    const d1 = one / 100;
    const d2 = nextFactor(two, c * 10, FACE, [d1]);
    const f = (d1 / d2 - 1) * 100;
    const rate1 = (1 / d1 - 1) * 100;
    const rate2 = (Math.sqrt(1 / d2) - 1) * 100;
    if (Math.abs(f - rate2) < 0.4) return null;
    return {
      text: `Two sound Government papers are on sale. The first pays ₹ 100 in one year and nothing else, and costs ₹ ${dec(one, 2)}. The second has a face value of ${rupees(FACE)}, pays a coupon of ${c}% at the end of each year, is repaid at face value in two years, and costs ${rupees(two)}. Which rate for the **second year alone** do these prices imply?`,
      conventions: ['Rates are compounded once a year.'],
      hints: ['What is ₹ 1 of year 1 worth today? Use it for the first coupon of the second paper.', 'What is left of the price pays for the last payment. So what is ₹ 1 of year 2 worth today?'],
      working: [
        { title: '₹ 1 of year 1', text: `${dec(one, 2)} ÷ 100 = ${dec(d1, 4)}` },
        { title: '₹ 1 of year 2', text: `(${two} − ${c * 10} × ${dec(d1, 4)}) ÷ ${FACE + c * 10} = ${dec(d2, 5)}` },
        { title: 'Year 2 alone', text: `${dec(d1, 4)} ÷ ${dec(d2, 5)} − 1 = ${p2(f)}` },
      ],
      explanation: `The prices hold a spot rate of ${p2(rate1)} for one year and ${p2(rate2)} for two. The coupon bond cannot be used directly, as its yield is a mixture of both.`,
      answer: f,
      errors: keyed(rng, [
        err(rate2, 'Gave the spot rate for two years.', 'It covers year 1 too. Only year 2 is wanted.'),
        err(rate1, 'Gave the rate for the first year.', 'It follows from the first paper alone.'),
        err((FACE + c * 10 - two) / two * 100, 'Took the second paper for one that ends after a year.', 'Its last payment comes in two years.'),
        err((d1 / nextFactor(two, c * 10, FACE - c * 10, [d1]) - 1) * 100, 'Left the coupon out of the last payment.', `The holder gets ${rupees(FACE + c * 10)} at the end of year 2.`),
        err((d1 / (two / (FACE + 2 * c * 10)) - 1) * 100, 'Treated the first coupon as if it came in year 2.', 'It comes a year earlier and is worth more.'),
        err((c * 1000) / two, 'Gave the current yield of the second paper.', 'It says nothing about a single year.'),
      ].filter((e) => e.value > 0), 2),
    };
  }, 30),
  check(q) {
    const one = grab(q, /costs ₹ (\d+\.\d+)\. The/) / 100;
    const c = 10 * (percents(q)[0] as number);
    const two = grab(q, /and costs ₹ ([\d,]+\d)\. Which/);
    return ((one * (FACE + c)) / (two - c * one) - 1) * 100;
  },
});

const stripped = computedTextTemplate({
  id: 'V21.bond-against-its-payments-sold-singly',
  conceptId: 'c7',
  difficulty: 'medium',
  build: patiently((rng) => {
    const s1 = rng.int(6, 9);
    const step = rng.pick([-1, 1, 1.5]);
    const s = [s1, s1 + step, s1 + 2 * step];
    const f = s.map((r, i) => pvFactor(r, i + 1, 3));
    const c = rng.int(6, 12) * 10;
    const flows = [c, c, FACE + c];
    const worth = flows.reduce((v, x, i) => v + x * at(f, i), 0);
    const gap = rng.pick([-1, 1]) * rng.int(8, 30);
    const quote = near(worth) + gap;
    const gain = Math.abs(worth - quote);
    const own = yieldOf(quote, flows);
    const single = flows.reduce((v, x) => v + x * at(f, 2), 0);
    const cheap = worth > quote;
    const say = (buy: boolean, x: number) => (buy ? `Buy the bond and sell its payments: ${paise(x)} a bond` : `Buy the payments and sell the bond: ${paise(x)} a bond`);
    if (Math.abs(single - quote) < 1 || Math.abs(Math.abs(single - quote) - gain) < 1) return null;
    return {
      text: `A sound bond with a face value of ${rupees(FACE)} pays ${rupees(c)} at the end of each year and is repaid at face value in three years. It is quoted at ${rupees(quote)}. Single payments due in one, two or three years can be bought and sold at the spot rates below. How can a dealer earn a sure gain today, and how much?`,
      tables: [{ head: ['Due in', 'Spot rate', 'Worth of ₹ 1 today'], rows: s.map((r, i) => [`${i + 1} ${i === 0 ? 'year' : 'years'}`, `${r}%`, factorText(at(f, i))]) }],
      conventions: ['Leave out costs of dealing. The dealer can also sell what is not in hand and deliver it later. Use the factors given.'],
      hints: ['What are the three payments worth together, each at its own rate?'],
      working: [
        { title: 'Payments one by one', text: `${c} × ${factorText(at(f, 0))} + ${c} × ${factorText(at(f, 1))} + ${rupees(FACE + c).replace('₹ ', '')} × ${factorText(at(f, 2))} = ${paise(worth)}` },
        { title: 'Against the quote', text: `${paise(worth)} ${cheap ? 'is more' : 'is less'} than ${rupees(quote)}, by ${paise(gain)}` },
      ],
      explanation: `The dealer buys what is cheap and sells what is dear, here the ${cheap ? 'bond against its parts' : 'parts against the bond'}. All later payments cancel out. Such trades push the price of a coupon bond towards the value at spot rates. Its own yield of about ${dec(own, 1)}% only sums up this price.`,
      correct: say(cheap, gain),
      errors: [
        err(say(!cheap, gain), 'Bought what is dear and sold what is cheap.', `The payments are worth ${paise(worth)}, and the bond costs ${rupees(quote)}.`, true),
        err(say(single > quote, Math.abs(single - quote)), 'Discounted every payment at the three-year factor.', 'The coupons of years 1 and 2 come sooner and take the factors of their own years.'),
        err(`None: the bond yields ${dec(own, 1)}%, close to the spot rates`, 'Compared the yield with the rates by eye.', 'A gap in the price can hide behind a small difference in the yield.'),
      ],
    };
  }, 30),
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const c = grab(q, /pays ₹ (\d+) at/);
    const quote = grab(q, /quoted at ₹ ([\d,]+\d)/);
    const worth = rows.reduce((v, r, i) => v + Number(r[2]) * (i === 2 ? FACE + c : c), 0);
    return `${worth > quote ? 'Buy the bond and sell its payments' : 'Buy the payments and sell the bond'}: ${paise(Math.abs(worth - quote))} a bond`;
  },
});

const premium = figureTemplate({
  id: 'V21.expected-rate-under-a-liquidity-premium',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [s1, s2] = pairOf(rng);
    const extra = rng.int(3, 12) / 10;
    const f = forwardRate(s1, 1, s2, 2);
    const answer = f - extra;
    if (Math.abs(answer - s1) < 0.1) return null;
    const mean = (s1 + s2) / 2;
    return {
      text: `The one-year spot rate is ${s1}% and the two-year spot rate is ${s2}%. ${pickBuyer(rng)} holds that the forward rate for the second year contains a liquidity premium of ${extra} percentage ${extra === 1 ? 'point' : 'points'}, as lenders dislike tying their money up. Which one-year rate does the market then **expect** for next year?`,
      conventions: [SPOT],
      hints: ['First find the forward rate. Is the premium a part of it, or does it come on top?'],
      working: [
        { title: 'Forward rate', text: `${dec(1 + s2 / 100, 3)}² ÷ ${dec(1 + s1 / 100, 3)} − 1 = ${p2(f)}` },
        { title: 'Expected rate', text: `${p2(f)} − ${extra}% = ${p2(answer)}` },
      ],
      explanation: `Under pure expectations the market would expect ${p2(f)}. With a premium, a part of the forward rate only pays for the longer time. ${s2 > s1 && answer < s1 ? 'So this curve rises although the market expects a lower rate.' : `So the market expects ${p2(answer)}, which is ${answer > s1 ? 'above' : 'below'} the ${s1}% of today.`}`,
      answer,
      errors: keyed(rng, [
        err(f, 'Gave the forward rate itself.', `It holds the premium of ${extra} ${extra === 1 ? 'point' : 'points'} too.`),
        err(f + extra, 'Added the premium to the forward rate.', 'The forward rate is the expected rate plus the premium.'),
        err(s2 - extra, 'Took the premium off the two-year rate.', 'The two-year rate covers both years. The premium is in the rate for year 2.'),
        err(mean, 'Took the average of both spot rates.', 'The two-year rate already is an average over the two years.'),
        err(s1 + extra, 'Added the premium to the rate of today.', 'This leaves out what the two-year rate says about next year.'),
      ], 3),
    };
  },
  check(q) {
    const [s1 = NaN, s2 = NaN] = percents(q);
    return ((1 + s2 / 100) ** 2 / (1 + s1 / 100) - 1) * 100 - grab(q, /premium of ([\d.]+) percentage/);
  },
});

type Shape = 'Rising' | 'Falling' | 'Flat' | 'Humped';
const SAYS: Record<Shape, string> = {
  Rising: 'short-term rates should go up',
  Falling: 'short-term rates should go down',
  Flat: 'short-term rates should stay as they are',
  Humped: 'short-term rates should go up first and later down',
};
const shapeOf = (x: readonly number[]): Shape => {
  const [a, , c, d] = x as [number, number, number, number];
  return Math.max(...x) - Math.min(...x) < 0.15 ? 'Flat' : c > a + 0.3 && c > d + 0.3 ? 'Humped' : d > a ? 'Rising' : 'Falling';
};
const reading = computedTextTemplate({
  id: 'V21.what-the-yield-curve-says',
  conceptId: 'c8',
  difficulty: 'easy',
  build(rng) {
    const want = rng.pick(['Rising', 'Falling', 'Flat', 'Humped'] as const);
    const base = rng.int(62, 88) / 10;
    const moves = { Rising: [0, 0.5, 0.9, 1.4], Falling: [0, -0.4, -0.9, -1.3], Flat: [0, 0, 0.1, 0], Humped: [0, 0.8, 1.2, 0.3] }[want];
    const y = moves.map((m, i) => roundTo(base + m + (want === 'Flat' || i === 0 ? 0 : rng.int(-1, 1) / 10), 1));
    if (shapeOf(y) !== want) return null;
    const line = (s: Shape, says: Shape = s) => `${s}: ${SAYS[says]}`;
    const others = rng.shuffle((Object.keys(SAYS) as Shape[]).filter((s) => s !== want));
    const swapped = { Rising: 'Falling', Falling: 'Rising', Flat: 'Rising', Humped: 'Flat' }[want] as Shape;
    return {
      text: 'Bonds of the Government without coupons yield the rates below. Name the shape of the yield curve and say what the pure expectations theory reads in it.',
      tables: [{ head: ['Years to run', 'Yield a year'], rows: [1, 3, 7, 15].map((t, i) => [String(t), `${dec(at(y, i), 1)}%`]) }],
      hints: ['Go from the short bonds to the long ones. In this theory, a long rate is the average of the short rates that the market expects.'],
      working: [{ title: 'From short to long', text: y.map((x) => `${dec(x, 1)}%`).join(', ') }, { title: 'Meaning', text: `If long rates are averages of expected short rates, ${SAYS[want]}.` }],
      explanation: `${want}: ${SAYS[want]}. The theory of the liquidity premium would add that long yields hold an extra for the longer time, so ${want === 'Rising' ? 'a rise of the curve alone does not prove that rates are expected to go up' : want === 'Flat' ? 'a flat curve may even mean that rates are expected to fall a little' : 'the expected fall is even larger than the forward rates show'}.`,
      correct: line(want),
      errors: [
        err(line(want, swapped), 'Read the right shape in the wrong way.', `A long rate is an average of the short rates to come. Here this means that ${SAYS[want]}.`, true),
        ...others.map((s) => err(line(s), `Took the curve for a ${s.toLowerCase()} one.`, `Go through the yields from 1 to 15 years: ${y.map((x) => `${dec(x, 1)}%`).join(', ')}.`)),
      ],
    };
  },
  check(q) {
    const s = shapeOf((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]!.replace('%', ''))));
    return `${s}: ${SAYS[s]}`;
  },
});

export const curveTemplates: Template[] = [hidden, later, twoBonds, stripped, premium, reading].map((t) => twoMarks(t as Template));
