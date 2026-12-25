/** V19 templates with one rate of growth: a holding period (c1), level and growing dividends (c2), growth from kept profit (c3), rates read out of a price (c4), a share with its dividend and the value of growth (c7). */
import { constantGrowth, growthOpportunities, holdingValue, impliedGrowth } from '@/engine/investment/dividendValue';
import type { Template } from '../api';
import { PAISE, PERCENT_1, REQUIRED, amounts, at, computedTextTemplate, dec, err, factorText, factorsOf, figureTemplate, grab, keyed, paise, percents, pickListed, price, rupees, tidy, to2, twoMarks } from './V19.shared';

const one = (x: number): string => dec(x, x % 1 === 0 ? 0 : 1);

// ---------------------------------------------------------------- c1

const oneYear = figureTemplate({
  id: 'V19.value-for-one-year',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick([10, 12, 14, 15, 16, 20]);
    const d = rng.int(4, 18);
    const p = rng.step(120, 640, 5);
    const answer = (d + p) / (1 + k / 100);
    return {
      text: `An investor wants to hold a share of ${c.firm} for exactly one year. At the end of the year, a dividend of ${rupees(d)} is expected, and the share should then sell for ${rupees(p)}. The investor requires a return of ${k}%. What is the share worth to this investor today?`,
      hints: ['What does the investor receive at the end of the year, all in all?'],
      working: [
        { title: 'Received after a year', text: `${rupees(d)} + ${rupees(p)} = ${rupees(d + p)}` },
        { title: 'Value today', text: `${rupees(d + p)} ÷ ${dec(1 + k / 100, 2)} = ${paise(answer)}` },
      ],
      explanation: `Whoever pays ${paise(answer)} and receives ${rupees(d + p)} a year later earns ${k}%. The price at the end is itself a forecast: it rests on what the next holder expects of later dividends.`,
      answer,
      errors: keyed(rng, [
        err(p / (1 + k / 100), 'Left out the dividend.', 'It is received at the end of the year as well.'),
        err(p / (1 + k / 100) + d, 'Added the dividend without discounting it.', 'It also comes in a year only.'),
        err((d + p) * (1 - k / 100), `Took ${k}% off the sum.`, `The sum has to be divided by ${dec(1 + k / 100, 2)}.`),
        err((p - d) / (1 + k / 100), 'Took the dividend off the price.', 'The investor receives both.'),
      ], 4),
    };
  },
  check(q) {
    const [d = NaN, p = NaN] = amounts(q);
    return ((d + p) * 100) / (100 + at(percents(q), 0));
  },
});

const twoYears = figureTemplate({
  id: 'V19.value-for-two-years',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick(REQUIRED);
    const [f1, f2] = factorsOf(k, 2) as [number, number];
    const d1 = rng.int(5, 16);
    const d2 = d1 + rng.int(1, 3);
    const p = rng.step(150, 700, 10);
    const answer = holdingValue([d1, d2], p, [f1, f2]);
    return {
      text: `The share of ${c.firm} is expected to pay a dividend of ${rupees(d1)} in one year and of ${rupees(d2)} in two years. Right after the second dividend it should sell for ${rupees(p)}. What is it worth today to a holder who requires ${k}% a year?`,
      conventions: [`Present value factors at ${k}%: ${factorText(f1)} for year 1 and ${factorText(f2)} for year 2.`],
      hints: ['Three sums come in. When does each one come?'],
      working: [
        { title: 'Year 1', text: `${rupees(d1)} × ${factorText(f1)} = ${paise(d1 * f1)}` },
        { title: 'Year 2', text: `(${rupees(d2)} + ${rupees(p)}) × ${factorText(f2)} = ${paise((d2 + p) * f2)}` },
        { title: 'Value today', text: `${paise(answer)}` },
      ],
      explanation: 'The price of year 2 comes on the same day as the second dividend, so it takes the same factor. If the forecast went on for ever, the selling price would disappear and only dividends would be left.',
      answer,
      errors: keyed(rng, [
        err(d1 * f1 + d2 * f2 + p * f1, 'Brought the selling price back over one year only.', 'The share is sold after two years.'),
        err(d1 * f1 + d2 * f2 + p * tidy(f2 * f1), 'Brought the selling price back over three years.', 'It comes together with the second dividend.'),
        err(d1 + d2 + p * f2, 'Added the two dividends without discounting them.', 'They come in one and in two years.'),
        err(p * f2, 'Left out both dividends.', 'They belong to the holder.'),
        err((d1 + d2 + p) * f2, 'Used the factor of year 2 for all three sums.', 'The first dividend comes a year earlier.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.9), 3),
    };
  },
  check(q) {
    const [d1 = NaN, d2 = NaN, p = NaN] = amounts(q);
    const [a = NaN, b = NaN] = [...(q.conventions[0] ?? '').matchAll(/0\.\d+/g)].map((m) => Number(m[0]));
    return d1 * a + d2 * b + p * b;
  },
});

// ---------------------------------------------------------------- c2

const level = figureTemplate({
  id: 'V19.value-of-a-level-dividend',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const eps = rng.step(16, 60, 2);
    const payout = rng.pick([50, 60, 75, 80]);
    const d = (eps * payout) / 100;
    const k = rng.pick([10, 12, 12.5, 15, 16]);
    const answer = d / (k / 100);
    if (d % 1 !== 0) return null;
    return {
      text: `${c.firm} earns ${rupees(eps)} a share and pays a dividend of ${rupees(d)} at the end of each year. The rest is spent on repairs that keep earnings where they are, so the dividend will not grow. Holders require ${k}% a year. What is a share worth?`,
      hints: ['A payment that stays the same for ever is divided by the rate.'],
      working: [{ title: 'Value', text: `${rupees(d)} ÷ ${dec(k / 100, 3)} = ${paise(answer)}` }],
      explanation: `${paise(answer)} at ${k}% brings ${rupees(d)} a year. Only what holders receive counts. Earnings that are used up to stand still do not reach them.`,
      answer,
      errors: keyed(rng, [
        err(eps / (k / 100), 'Valued the earnings.', 'Holders receive the dividend only, and the rest does not bring growth.'),
        err(d / (1 + k / 100), 'Discounted one dividend for one year.', 'The dividend comes every year, without an end.'),
        err(d / (k / 100) + d, 'Added one more dividend.', 'The first payment comes in a year. None is due today.'),
        err(d * k, 'Multiplied by the rate.', 'A higher required return has to give a lower value.'),
        err((eps - d) / (k / 100), 'Valued the part that is kept.', 'Holders receive the dividend.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 0.5), 3),
    };
  },
  check: (q) => (at(amounts(q), 1) * 100) / at(percents(q), 0),
});

const growing = figureTemplate({
  id: 'V19.value-with-steady-growth',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.int(11, 18);
    const g = rng.int(3, Math.min(10, k - 5));
    const d = rng.int(3, 20);
    const answer = constantGrowth(d * (1 + g / 100), k, g);
    return {
      text: `${c.firm} has just paid a dividend of ${rupees(d)} a share. Dividends are expected to grow by ${g}% a year for ever. Holders require ${k}%. What is a share worth now?`,
      hints: ['The formula needs the next dividend, and not the last one.'],
      working: [
        { title: 'Next dividend', text: `${rupees(d)} × ${dec(1 + g / 100, 2)} = ${paise(d * (1 + g / 100))}` },
        { title: 'Value', text: `${paise(d * (1 + g / 100))} ÷ (${dec(k / 100, 2)} − ${dec(g / 100, 2)}) = ${paise(answer)}` },
      ],
      explanation: `Holders get ${dec(k - g, 0)}% as next year’s dividend yield and ${g}% as growth of the price, together ${k}%. If growth were one point higher, the value would be ${paise(constantGrowth(d * (1 + (g + 1) / 100), k, g + 1))}. Small changes in growth move the result a lot.`,
      answer,
      errors: keyed(rng, [
        err(constantGrowth(d, k, g), 'Used the dividend that has just been paid.', 'A buyer today receives the next one first.'),
        err((d * (1 + g / 100)) / (k / 100), 'Left the growth out of the rate.', 'The growth of later dividends is taken into account by dividing by k − g.'),
        err(constantGrowth(d * (1 + g / 100) ** 2, k, g), 'Let the dividend grow for two years.', 'This would be the value in a year from now.'),
        err((d * (1 + g / 100)) / ((k + g) / 100), 'Added the two rates.', 'Growth raises the value, so it comes off the required return.'),
      ], 3),
    };
  },
  check(q) {
    const [g = NaN, k = NaN] = percents(q);
    return (at(amounts(q), 0) * (100 + g)) / (k - g);
  },
});

const later = figureTemplate({
  id: 'V19.price-some-years-on',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.int(12, 18);
    const g = rng.pick([4, 5, 6, 8, 10]);
    const n = rng.pick([2, 3]);
    const d = rng.step(4, 20, 1);
    if (k - g < 4) return null;
    const now = constantGrowth(d, k, g);
    const answer = now * (1 + g / 100) ** n;
    const power = tidy((1 + g / 100) ** n);
    return {
      text: `${c.firm} will pay a dividend of ${rupees(d)} a share in one year. Dividends then grow by ${g}% a year for ever, and holders require ${k}%. If all this comes true, at which price should the share sell in ${n} years, just after the dividend of that year?`,
      conventions: [`1.${String(g).padStart(2, '0')}${n === 2 ? '²' : '³'} = ${dec(power, 6).replace(/0+$/, '')}`],
      hints: [`Which dividend is the first that a buyer in ${n} years will receive?`],
      working: [
        { title: 'Price today', text: `${rupees(d)} ÷ ${dec((k - g) / 100, 2)} = ${paise(now)}` },
        { title: `In ${n} years`, text: `${paise(now)} × ${dec(power, 6).replace(/0+$/, '')} = ${paise(answer)}` },
      ],
      explanation: `With steady growth, the price grows as fast as the dividend, by ${g}% a year. It does not grow by ${k}%, since holders receive the rest of their return as dividends.`,
      answer,
      errors: keyed(rng, [
        err(now * (1 + k / 100) ** n, 'Let the price grow at the required return.', 'A part of this return is paid out as dividends.'),
        err(now, 'Gave the price of today.', 'Later buyers receive higher dividends.'),
        err(now * (1 + g / 100) ** (n - 1), 'Let the price grow for a year too few.', `From today, ${n} years go by.`),
        err(now * (1 + g / 100) ** (n + 1), 'Let the price grow for a year too many.', 'The next dividend is already a year ahead in the price of today.'),
      ], 2),
    };
  },
  check(q) {
    const [g = NaN, k = NaN] = percents(q);
    const n = grab(q, /sell in (\d) years/);
    return (at(amounts(q), 0) * (1 + g / 100) ** n * 100) / (k - g);
  },
});

// ---------------------------------------------------------------- c3

const kept = figureTemplate({
  id: 'V19.value-with-growth-from-kept-profit',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const b = rng.pick([20, 25, 30, 40, 50, 60]);
    const r = rng.pick([10, 12, 15, 16, 18, 20]);
    const g = tidy((b * r) / 100);
    const k = rng.int(11, 18);
    const e = rng.int(10, 48);
    if (g % 1 !== 0 || k - g < 4 || k === r) return null;
    const answer = constantGrowth(e * (1 - b / 100), k, g);
    const keptOnly = k - tidy(((100 - b) * r) / 100);
    return {
      text: `${c.firm} expects earnings of ${rupees(e)} a share next year. It keeps ${b}% of its profit each year and earns ${r}% on all money that it keeps. Holders require ${k}%. What is a share worth by the model of steady growth?`,
      hints: ['Two figures have to be found first: next year’s dividend and the growth.'],
      working: [
        { title: 'Dividend of next year', text: `${rupees(e)} × ${100 - b}% = ${paise(e * (1 - b / 100))}` },
        { title: 'Growth', text: `${b}% × ${r}% = ${g}%` },
        { title: 'Value', text: `${paise(e * (1 - b / 100))} ÷ (${dec(k / 100, 2)} − ${dec(g / 100, 2)}) = ${paise(answer)}` },
      ],
      explanation: `Growth is not a gift. It is paid for by the ${b}% that holders do not receive. ${r > k ? `As kept money earns ${r}% and holders want ${k}%, keeping profit lifts the value.` : `As kept money earns ${r}% and holders want ${k}%, the share would be worth more if all profit were paid out: ${paise(e / (k / 100))}.`}`,
      answer,
      errors: keyed(rng, [
        err(constantGrowth(e, k, g), 'Took the whole earnings as dividend.', `Only ${100 - b}% is paid out.`),
        err((e * (1 - b / 100)) / (k / 100), 'Left out the growth.', 'Kept profit lets later dividends grow.'),
        err(keptOnly > 1 ? (e * (1 - b / 100)) / (keptOnly / 100) : -1, 'Worked out the growth with the part paid out.', 'Growth comes from the part that is kept.'),
        err((e * (b / 100)) / ((k - g) / 100), 'Valued the part that is kept.', 'Holders receive the other part.'),
        err(constantGrowth(e * (1 - b / 100) * (1 + g / 100), k, g), 'Let the dividend grow once more.', 'The earnings are those of next year already.'),
      ].filter((e2) => e2.value > 0 && Math.abs(e2.value - answer) > 0.5), 3),
    };
  },
  check(q) {
    const [b = NaN, r = NaN, k = NaN] = percents(q);
    return (at(amounts(q), 0) * (100 - b)) / (k - (b * r) / 100);
  },
});

const newMoney = figureTemplate({
  id: 'V19.value-when-new-money-earns-less',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const book = rng.step(80, 300, 20);
    const old = rng.pick([18, 20, 22, 24, 25]);
    const fresh = rng.pick([8, 10, 12, 15]);
    const b = rng.pick([20, 25, 30, 40, 50]);
    const k = rng.int(11, 16);
    const e = (book * old) / 100;
    const g = tidy((b * fresh) / 100);
    const wrong = tidy((b * old) / 100);
    if (e % 1 !== 0 || g % 1 !== 0 || k - g < 4 || k === fresh) return null;
    const answer = constantGrowth(e * (1 - b / 100), k, g);
    return {
      text: `${c.firm} has a book value of ${rupees(book)} a share and will earn ${old}% on it next year and in all later years. It keeps ${b}% of each year’s profit. But its best markets are taken, so money that is kept from now on will earn only ${fresh}%. Holders require ${k}%. What is a share worth?`,
      conventions: ['The first dividend comes in one year. The payout does not change.'],
      hints: ['Which return decides how fast profits grow from now on?'],
      working: [
        { title: 'Earnings and dividend', text: `${rupees(book)} × ${old}% = ${rupees(e)}; ${100 - b}% of it = ${paise(e * (1 - b / 100))}` },
        { title: 'Growth', text: `${b}% × ${fresh}% = ${g}%` },
        { title: 'Value', text: `${paise(e * (1 - b / 100))} ÷ (${dec(k / 100, 2)} − ${dec(g / 100, 2)}) = ${paise(answer)}` },
      ],
      explanation: `The return on old money gives the level of earnings, and the return on new money their growth. If all profit were paid out, the share would be worth ${paise(e / (k / 100))}, ${fresh < k ? `which is more. New money earns ${fresh}%, and holders could get ${k}% elsewhere` : `which is less. New money earns ${fresh}%, more than the ${k}% that holders want`}.`,
      answer,
      errors: keyed(rng, [
        err(k - wrong > 0.9 ? constantGrowth(e * (1 - b / 100), k, wrong) : -1, 'Used the return on old money for the growth.', `Growth comes from new money, and this earns ${fresh}%.`),
        err(constantGrowth(((book * fresh) / 100) * (1 - b / 100), k, g), 'Used the return on new money for the present earnings.', `The money already at work goes on earning ${old}%.`),
        err((e * (1 - b / 100)) / (k / 100), 'Left out the growth.', `Kept profit still earns ${fresh}%.`),
        err(constantGrowth(e, k, g), 'Took the whole earnings as dividend.', `Only ${100 - b}% is paid out.`),
        err(k - tidy((b * (old + fresh)) / 200) > 0.9 ? constantGrowth(e * (1 - b / 100), k, tidy((b * (old + fresh)) / 200)) : -1, 'Used the average of the two returns for the growth.', 'All growth comes from new money.'),
      ].filter((x) => x.value > 0 && Math.abs(x.value - answer) > 0.5), 3),
    };
  },
  check(q) {
    const [old = NaN, b = NaN, fresh = NaN, k = NaN] = percents(q);
    return (((at(amounts(q), 0) * old) / 100) * (100 - b)) / (k - (b * fresh) / 100);
  },
});

// ---------------------------------------------------------------- c4

const verdict = (offered: number, wanted: number): string => `It offers ${dec(offered, 1)}%, so it is priced ${offered > wanted ? 'below' : 'above'} its estimated value`;
const offer = computedTextTemplate({
  id: 'V19.return-that-the-price-offers',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const c = pickListed(rng);
    const d = rng.int(4, 20);
    const g = rng.int(4, 9);
    const wanted = rng.int(11, 16);
    const p = rng.step(100, 420, 10);
    const yieldNext = (d * (1 + g / 100) * 100) / p;
    const answer = tidy(yieldNext + g);
    const slack = [answer, tidy((d * 100) / p + g), yieldNext, tidy(yieldNext + wanted)].some((x) => Math.abs((x * 10) % 1 - 0.5) < 0.03);
    if (Math.abs(answer - wanted) < 0.7 || answer < 8 || answer > 21 || slack || yieldNext < 2.2) return null;
    const old = tidy((d * 100) / p + g);
    const main = rng.int(0, 1);
    const right = verdict(answer, wanted);
    const swap = right.includes('below') ? right.replace('below', 'above') : right.replace('above', 'below');
    const errors = [
      err(swap, 'Drew the wrong conclusion from the right rate.', 'If a price offers more than holders require, it is lower than the value that they would put on the share.', main === 0 ? true : undefined),
      err(verdict(yieldNext, wanted), 'Left out the growth.', 'The price is expected to grow with the dividend, and this is a part of the return.', main === 1 ? true : undefined),
      err(verdict(old, wanted), 'Used the dividend that has just been paid.', 'The holder receives the next dividend.'),
    ];
    if (new Set([right, ...errors.map((e) => e.value)]).size < 4) return null;
    return {
      text: `${c.firm} has just paid a dividend of ${rupees(d)}. Dividends should grow by ${g}% a year for ever. The share trades at ${rupees(p)}, and holders require ${wanted}% for a risk of this kind. Which return does the price offer, and what follows?`,
      conventions: ['Rates in the options are rounded to one decimal place.'],
      hints: ['Return = next dividend ÷ price + growth.'],
      working: [
        { title: 'Dividend yield of next year', text: `${rupees(d)} × ${dec(1 + g / 100, 2)} ÷ ${rupees(p)} = ${dec(yieldNext, 1)}%` },
        { title: 'Return offered', text: `${dec(yieldNext, 1)}% + ${g}% = ${dec(answer, 1)}%, against ${wanted}% required` },
      ],
      explanation: `At a required return of ${wanted}%, the estimated value is ${price(to2(constantGrowth(d * (1 + g / 100), wanted, g)))}, against a price of ${rupees(p)}. Both ways lead to the same verdict. It holds only as long as the forecast of growth does.`,
      correct: right,
      errors,
    };
  },
  check(q) {
    const [d = NaN, p = NaN] = amounts(q);
    const [g = NaN, k = NaN] = percents(q);
    return verdict((d * (100 + g)) / p + g, k);
  },
});

const implied = figureTemplate({
  id: 'V19.growth-that-the-price-assumes',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.int(11, 17);
    const d = rng.int(4, 16);
    const p = rng.step(120, 480, 10);
    const answer = impliedGrowth(p, d, k);
    if (answer < 3 || k - answer < 1.5) return null;
    const plain = k - (d / p) * 100;
    return {
      text: `The share of ${c.firm} trades at ${rupees(p)}. A dividend of ${rupees(d)} has just been paid, and holders require ${k}% a year. Which growth of dividends, the same every year and for ever, does this price take for granted?`,
      hints: ['Write the next dividend as last dividend × (1 + g), then solve for g.'],
      working: [
        { title: 'Equation', text: `${p} = ${d} × (1 + g) ÷ (${dec(k / 100, 2)} − g)` },
        { title: 'Solved for g', text: `g = (${p} × ${dec(k / 100, 2)} − ${d}) ÷ (${p} + ${d}) = ${dec(p * (k / 100) - d, 2)} ÷ ${p + d} = ${dec(answer, 1)}%` },
        { title: 'Check', text: `Yield of next year ${dec(k - answer, 1)}% + growth ${dec(answer, 1)}% = ${k}%` },
      ],
      explanation: 'This turns the model round. The price is known, and the question is whether the growth behind it can be believed. Growth for ever above that of the whole economy cannot.',
      answer,
      errors: keyed(rng, [
        err(plain, 'Took the last dividend for the next one.', 'The next dividend is already higher by g, so it stands on both sides of the equation.'),
        err((d / p) * 100, 'Gave the dividend yield.', 'The growth makes up the rest of the required return.'),
        err((p * k - 100 * d) / (p - d), 'Took the dividend off the price below the line.', 'The dividend is added there: p × g + d × g = (p + d) × g.'),
        err(k + (d / p) * 100, 'Added the yield to the required return.', 'Yield and growth together make up the required return.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.15), 3),
    };
  },
  check(q) {
    const [p = NaN, d = NaN] = amounts(q);
    return (100 * ((p * at(percents(q), 0)) / 100 - d)) / (p + d);
  },
});

// ---------------------------------------------------------------- c7

const withDividend = figureTemplate({
  id: 'V19.price-with-the-dividend',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.int(11, 17);
    const g = rng.int(3, 8);
    const d = rng.int(4, 20);
    if (k - g < 4) return null;
    const ex = constantGrowth(d * (1 + g / 100), k, g);
    return {
      text: `${c.firm} will pay a dividend of ${rupees(d)} a share in a few days. Whoever buys the share today still receives it. Later dividends will grow by ${g}% a year for ever, and holders require ${k}%. What is the share worth today, with the dividend that is about to be paid?`,
      conventions: ['The few days until the payment need no discounting.'],
      hints: ['What will the share be worth on the day after the payment? What does the buyer of today get on top?'],
      working: [
        { title: 'Value after the payment', text: `${rupees(d)} × ${dec(1 + g / 100, 2)} ÷ ${dec((k - g) / 100, 2)} = ${paise(ex)}` },
        { title: 'Value with the dividend', text: `${paise(ex)} + ${rupees(d)} = ${paise(ex + d)}` },
      ],
      explanation: `On the day from which buyers no longer receive the dividend, the price should fall by about ${rupees(d)}, to ${paise(ex)}. Nobody loses by this: holders have the cash instead.`,
      answer: ex + d,
      errors: keyed(rng, [
        err(ex, 'Left out the dividend that is about to be paid.', 'The model values only payments from next year on.'),
        err(constantGrowth(d, k, g), 'Took the dividend of this week for that of next year.', 'The first dividend in the formula is the one that comes in a year.'),
        err(ex - d, 'Took the dividend off.', 'The buyer of today receives it.'),
        err(ex * (1 + g / 100) + d, 'Let the dividend of next year grow for two years.', 'It lies one year ahead of the one that is about to be paid.'),
        err(ex + d * (1 + g / 100), 'Added the dividend of next year.', `What is about to be paid is ${rupees(d)}.`),
      ], 4),
    };
  },
  check(q) {
    const [g = NaN, k = NaN] = percents(q);
    const d = at(amounts(q), 0);
    return d + (d * (100 + g)) / (k - g);
  },
});

const chances = figureTemplate({
  id: 'V19.value-of-growth-opportunities',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick([10, 12, 12.5, 15, 16]);
    const e = rng.int(10, 40);
    const payout = rng.pick([40, 50, 60]);
    const d = tidy((e * payout) / 100);
    const base = e / (k / 100);
    const p = Math.round((base * rng.pick([1.15, 1.25, 1.4, 1.6])) / 5) * 5;
    const answer = growthOpportunities(p, e, k);
    return {
      text: `The share of ${c.firm} trades at ${rupees(p)}. Next year it is expected to earn ${rupees(e)} and to pay a dividend of ${price(d)}. Holders require ${one(k)}%. Which part of the price rests on future growth?`,
      conventions: ['Without growth, the company would pay out all its earnings, and they would stay the same for ever.'],
      hints: ['What would the share be worth if the company stopped growing and paid out everything?'],
      working: [
        { title: 'Value without growth', text: `${rupees(e)} ÷ ${dec(k / 100, 3)} = ${paise(base)}` },
        { title: 'Part for growth', text: `${rupees(p)} − ${paise(base)} = ${paise(answer)}` },
      ],
      explanation: `That is ${dec((answer / p) * 100, 0)}% of the price. It is worth something only if new projects earn more than ${one(k)}%. Growth that earns just ${one(k)}% adds nothing.`,
      answer,
      errors: keyed(rng, [
        err(p - base - d, 'Took off the dividend as well.', 'The dividend is a part of the earnings, which are already counted in full.'),
        err(p - base - e, 'Counted the earnings of next year twice.', 'Earnings ÷ required return covers all years from next year on.'),
        err(p - d / (k / 100), 'Valued only the dividend as if there were no growth.', 'Without growth, nothing needs to be kept, and all earnings are paid out.'),
        err(base, 'Gave the value without growth.', 'The question asks for the rest of the price.'),
        err(p - e / (1 + k / 100), 'Discounted the earnings of one year only.', 'They come every year, without an end.'),
        err((e - d) / (k / 100), 'Valued the profit that is kept.', 'The growth part is the price less the value without growth.'),
      ].filter((x) => x.value > 1 && Math.abs(x.value - answer) > 0.5), 3),
    };
  },
  check(q) {
    const [p = NaN, e = NaN] = amounts(q);
    return p - (e * 100) / at(percents(q), 0);
  },
});

const share = figureTemplate({
  id: 'V19.growth-in-the-multiple',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.int(10, 16);
    const m = rng.int(9, 32);
    const answer = 100 - 100 / ((m * k) / 100);
    const other = rng.pick([20, 30, 40]);
    if (answer < 12 || Math.abs(answer - 50) < 3) return null;
    return {
      text: `The share of ${c.firm} trades at ${m} times the earnings expected for next year. The company pays out ${other}% of its profit, and holders require ${k}%. Which part of the price, in per cent, pays for growth that is still to come?`,
      conventions: ['Without growth, all earnings would be paid out and stay the same for ever.'],
      hints: ['Set the earnings at ₹ 1. What is the price then, and what would the share be worth without growth?'],
      working: [
        { title: 'Price for ₹ 1 of earnings', text: `₹ ${m}` },
        { title: 'Value without growth', text: `₹ 1 ÷ ${dec(k / 100, 2)} = ₹ ${dec(100 / k, 2)}` },
        { title: 'Part for growth', text: `(${m} − ${dec(100 / k, 2)}) ÷ ${m} = ${dec(answer, 1)}%` },
      ],
      explanation: `Without growth, the share would trade at ${dec(100 / k, 1)} times earnings, 1 ÷ required return. All that lies above it is paid for growth. The payout plays no part in this question.`,
      answer,
      errors: keyed(rng, [
        err(100 / ((m * k) / 100), 'Gave the part that rests on present earnings.', 'The rest of the price pays for growth.'),
        err(100 - ((other / k) * 100) / m, 'Valued only the dividend as if there were no growth.', 'Without growth, all earnings are paid out.'),
        err(100 - (100 / k), 'Forgot the multiple.', 'The value without growth has to be set against the price.'),
        err((m * k) / 100 * 100 - 100, 'Related the growth part to the value without growth.', 'The question asks for a part of the price.'),
        err(100 - other, 'Gave the part of the profit that is kept.', 'What is kept is not what the market pays for growth.'),
      ].filter((x) => x.value > 0 && x.value < 100 && Math.abs(x.value - answer) > 1), 3),
    };
  },
  check: (q) => 100 * (1 - 100 / (grab(q, /at (\d+) times/) * at(percents(q), 1))),
});

export const basicTemplates: Template[] = [oneYear, twoYears, level, growing, later, kept, newMoney, offer, implied, withDividend, chances, share].map((t) => twoMarks(t as Template));
