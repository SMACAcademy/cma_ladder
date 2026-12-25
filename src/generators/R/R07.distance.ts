/** R07 figure templates on d1, d2 and the table of areas. */
import { table } from '@/content/rich';
import type { Template } from '../api';
import type { FigureFormat } from '../shared/objective';
import { toDecimals } from '@/engine/math/round';
import { cellValue, err, f4, figureTemplate, grab, keyed, patiently, pickShare, resultTemplate, rs, tidy, twoMarks } from './R04.shared';
import { AREAS, LEFT_NOTE, NO_DIVIDEND, PER_CENT, PLAIN4, STEPS4, TWO, areaTable, cage, d1Steps, lnText, n4, optionText, pickTerms, r2, r4, ratesText, readArea, readTerms, rootText, s2, s4, smooth, termsOf, twoRows } from './R07.shared';

const Z: FigureFormat = { dp: 4, signed: true, text: (n) => s4(n), roundingNote: 'Figures in the options have four decimal places.' };

const d1 = resultTemplate({
  id: 'R07.d1-of-an-option',
  conceptId: 'c2',
  difficulty: 'easy',
  format: Z,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null) return null;
    const v = t.vol / 100;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)}. ${optionText(rng.pick(['call', 'put']), t)} ${ratesText(t)} Given: ${lnText(t)}${rootText(t)}. What is d1?`,
      conventions: [NO_DIVIDEND, STEPS4],
      hints: ['d1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t)', 'Write the rate and the volatility as decimals, and the time in years.'],
      working: d1Steps(t).slice(0, 2).concat([{ title: 'd1', text: `${s4(t.top)} ÷ ${f4(t.spread)} = ${s4(t.d1)}` }]),
      explanation: `d1 is ${s4(t.d1)}. d2 is smaller by σ × √t, that is, by ${f4(t.spread)}.`,
      answer: t.d1,
      errors: keyed(rng, [
        err(t.d2, 'Gave d2.', 'd2 = d1 − σ × √t. It uses r − σ² ÷ 2 above the line.'),
        err((t.ln + (t.ratePct / 100 + v * v) * t.years) / t.spread, 'Used the whole variance.', 'Half of it is added to the rate.'),
        err((t.ln + (t.ratePct / 100) * t.years) / t.spread, 'Left out the variance.', 'Half the variance is added to the rate.'),
        err((-t.ln + t.drift) / t.spread, 'Took the logarithm of X ÷ S.', 'The share price stands on top.'),
        err((t.ln + t.drift) / (v * t.years), 'Divided by σ × t.', 'The time stands under the root there.'),
      ].filter((e) => Math.abs(e.value - t.d1) > 0.004), 4),
    };
  }, 60),
  check: (q) => readTerms(q).d1,
});

const d2 = resultTemplate({
  id: 'R07.d2-from-d1',
  conceptId: 'c2',
  difficulty: 'easy',
  format: Z,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null || t.months === 12) return null;
    const v = t.vol / 100;
    return {
      text: `For an option that ends in ${t.months} months, d1 is ${s4(t.d1)}. The volatility of the share is ${t.vol}% a year. The square root of ${t.years} is ${f4(t.root)}. What is d2?`,
      conventions: [NO_DIVIDEND, STEPS4],
      hints: ['d2 = d1 − σ × √t'],
      working: [{ title: 'σ × √t', text: `${tidy(v)} × ${f4(t.root)} = ${f4(t.spread)}` }, { title: 'd2', text: `${s4(t.d1)} − ${f4(t.spread)} = ${s4(t.d2)}` }],
      explanation: `d2 is ${s4(t.d2)}. It is always below d1, and the gap grows with volatility and time.`,
      answer: t.d2,
      errors: keyed(rng, [
        err(t.d1 + t.spread, 'Added σ × √t.', 'd2 is the smaller of the two.'),
        err(t.d1 - v * t.years, 'Took off σ × t.', 'The spread of returns grows with the square root of the time.'),
        err(t.d1 - v, 'Took off σ for a whole year.', `The option runs for ${t.months} months.`),
        err(t.d1 - (v * v) * t.years, 'Took off the variance.', 'The standard deviation is needed: σ × √t.'),
        err(t.d1 * (1 - t.spread), 'Took σ × √t as a percentage off d1.', 'It is taken off as a plain figure.'),
      ].filter((e) => Math.abs(e.value - t.d2) > 0.004), 4),
    };
  }, 60),
  check: (q) => r4(Number(/d1 is (−?)(\d\.\d+)/.exec(q.prompt.text)?.slice(1).join('').replace('−', '-')) - r4((grab(q, /share is (\d+)% a year/) / 100) * grab(q, /square root of [\d.]+ is (\d\.\d+)/))),
});

const negative = figureTemplate({
  id: 'R07.area-for-a-negative-d',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PLAIN4,
  build(rng) {
    const z = rng.int(8, 120) / 100;
    const middle = rng.bool();
    const neg = middle ? rng.bool() : true;
    const n = n4(z);
    const a = r4(n - 0.5);
    const answer = neg ? r4(1 - n) : n;
    const zs = [z, z + 0.1, z + 0.2].map(r2);
    const name = rng.pick(['d1', 'd2']);
    const t = middle ? table(['z', 'Area'], zs.map((x) => [toDecimals(x, 2), f4(r4(n4(x) - 0.5))]), `${AREAS}, from the middle to z`) : areaTable(zs);
    return {
      text: `For an option ${name} is ${s2(neg ? -z : z)}. The table shows areas under the normal curve${middle ? ' between the middle of the curve and z' : ' from the far left up to z'}. What is N(${name})?`,
      tables: [t],
      conventions: ['N(d) is the whole area to the left of d.'],
      hints: [middle ? 'Half of the whole area lies to the left of the middle.' : 'The curve is the same on both sides, and the whole area is 1.'],
      working: [
        { title: 'From the table', text: `${toDecimals(z, 2)}: ${f4(middle ? a : n)}` },
        { title: `N(${name})`, text: middle ? `0.5 ${neg ? '−' : '+'} ${f4(a)} = ${f4(answer)}` : `1 − ${f4(n)} = ${f4(answer)}` },
      ],
      explanation: `${f4(answer)}. ${neg ? 'For a d below nil the area must be below one half.' : 'For a d above nil the area must be above one half.'}`,
      answer,
      errors: keyed(rng, [
        err(1 - answer, `Gave the area for ${s2(neg ? z : -z)}.`, `${name} has ${neg ? 'a' : 'no'} minus sign.`),
        err(middle ? a : 0.5 + (n - 0.5) / 2, middle ? 'Used the printed area as it is.' : 'Halved the distance from one half.', middle ? 'It starts at the middle. The left half is missing.' : 'The area on the other side is 1 less the printed one.'),
        err(middle ? 1 - a : n - 0.5, middle ? 'Took the printed area off 1.' : 'Took one half off the printed area.', middle ? 'The printed area starts at the middle, not at the far left.' : 'This is the area between the middle and z.'),
        err(0.5 * n, 'Multiplied the printed area by one half.', 'Areas are added or taken off, not multiplied here.'),
      ], 3),
    };
  },
  check(q) {
    const m = /is (−?)(\d\.\d+)\. The/.exec(q.prompt.text);
    const v = cellValue(q.prompt.tables?.[0]?.rows[0]?.[1]);
    const n = /between the middle/.test(q.prompt.text) ? 0.5 + v : v;
    return m?.[1] === '−' ? 1 - n : n;
  },
});

const line = figureTemplate({
  id: 'R07.area-between-two-rows',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PLAIN4,
  build: patiently((rng) => {
    const z = tidy(rng.int(5, 110) / 100 + rng.int(20, 80) / 10000);
    const neg = rng.bool();
    const [low, high] = cage(z);
    const [a, b] = [n4(low), n4(high)];
    const share = tidy((z - low) * 100);
    const n = smooth(z);
    const exact = a + share * (b - a);
    // The slips must differ in the fourth decimal.
    if (Math.abs(((exact * 1e4) % 1) - 0.5) < 0.05 || n - a < 0.0008 || b - n < 0.0008) return null;
    const answer = neg ? r4(1 - n) : n;
    const f = (x: number) => (neg ? 1 - x : x);
    const name = rng.pick(['d1', 'd2']);
    return {
      text: `For an option ${name} is ${s4(neg ? -z : z)}. Find N(${name}) from the two rows of the table, going along the straight line between them.`,
      tables: [areaTable([low, high])],
      conventions: [LEFT_NOTE, 'Give the area with four decimal places.'],
      hints: [`How far is ${f4(z)} from the first row, as a part of the step of 0.01?`],
      working: [
        { title: 'Part of the step', text: `(${f4(z)} − ${toDecimals(low, 2)}) ÷ 0.01 = ${share}` },
        { title: `N(${f4(z)})`, text: `${f4(a)} + ${share} × (${f4(b)} − ${f4(a)}) = ${f4(n)}` },
        ...(neg ? [{ title: `N(${s4(-z)})`, text: `1 − ${f4(n)} = ${f4(answer)}` }] : []),
      ],
      explanation: `${f4(answer)}. Between two rows of the table the curve is almost straight, so this is exact enough.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(f(b - share * (b - a)), 'Counted from the wrong row.', `${f4(z)} is ${share} of the step away from the first row.`),
        err(f(share < 0.5 ? b : a), 'Took one of the rows as it is.', 'The question asks for the point between them.'),
        err(neg ? n : r4(1 - n), neg ? 'Forgot the minus sign of d.' : 'Took the area off 1.', neg ? 'For a d below nil the area is below one half.' : 'This is done for a d below nil only.'),
        err(f(a - share * (b - a)), 'Went away from the second row.', 'The area grows with z. So the part of the step is added to the first area.'),
        err(f(r4(a) + share * 0.01), 'Added a part of the step in z to the area.', 'The step between the two areas is needed.'),
      ]), 3),
    };
  }, 60),
  check(q) {
    const m = /is (−?)(\d\.\d{4})\./.exec(q.prompt.text);
    return readArea(q, (m?.[1] === '−' ? -1 : 1) * Number(m?.[2]));
  },
});

const chance = figureTemplate({
  id: 'R07.risk-neutral-chance-of-use',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PER_CENT,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null) return null;
    const kind = rng.pick(['call', 'put'] as const);
    const [z1, z2] = [r2(t.d1), r2(t.d2)];
    const [n1, n2] = [n4(z1), n4(z2)].map((n) => (kind === 'call' ? n : 1 - n)) as [number, number];
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)}. ${optionText(kind, t)} ${ratesText(t)} Given: ${lnText(t)}${rootText(t)}. With which risk-neutral probability will the ${kind} be used?`,
      tables: [twoRows(t.d1, t.d2)],
      conventions: [NO_DIVIDEND, TWO, LEFT_NOTE],
      hints: ['Which of the two areas goes with the exercise price in the formula?', kind === 'call' ? 'It is N(d2).' : 'It is N(−d2).'],
      working: [...d1Steps(t), { title: kind === 'call' ? 'N(d2)' : 'N(−d2)', text: kind === 'call' ? `N(${s2(z2)}) = ${f4(n2)}` : `1 − N(${s2(z2)}) = ${f4(n2)}` }],
      explanation: `${toDecimals(n2 * 100, 2)}%. The exercise price changes hands only if the option is used. So it is weighed with this probability.`,
      answer: n2 * 100,
      errors: keyed(rng, [
        err(n1 * 100, `Used d1.`, `This is the delta of the ${kind}${kind === 'put' ? ' without its sign' : ''}. The probability of use comes from d2.`),
        err((1 - n2) * 100, 'Gave the probability that the option lapses.', kind === 'call' ? 'A call is used if the share ends above the exercise price.' : 'A put is used if the share ends below the exercise price.'),
        err(n2 * t.factor * 100, 'Discounted the probability.', 'Only money is discounted.'),
        err((1 - n1) * 100, 'Used d1 and the wrong side.', 'The probability comes from d2.'),
        err(kind === 'call' ? n4(r2(t.d1 + t.spread)) * 100 : (1 - n4(r2(t.d1 + t.spread))) * 100, 'Added σ × √t to d1.', 'd2 is the smaller of the two.'),
      ].filter((e) => Math.abs(e.value - n2 * 100) > 0.2), 4),
    };
  }, 60),
  check(q) {
    const t = readTerms(q);
    const n = readArea(q, r2(t.d2));
    return 100 * (/European call/.test(q.prompt.text) ? n : 1 - n);
  },
});

const withYield = resultTemplate({
  id: 'R07.d1-with-a-dividend-yield',
  conceptId: 'c5',
  difficulty: 'medium',
  format: Z,
  build: patiently((rng) => {
    const base = pickTerms(rng);
    if (base === null) return null;
    const y = rng.pick([1, 2, 3, 4]);
    const t = termsOf(base.spot, base.strike, base.months, base.ratePct, base.vol, base.spot, y);
    const v = t.vol / 100;
    const [r, d] = [tidy(t.ratePct / 100), tidy(y / 100)];
    return {
      text: `One unit of an index fund costs ${rs(t.spot)}. ${optionText(rng.pick(['call', 'put']), t)} The fund pays a dividend yield of ${y}% a year. ${ratesText(t)} The yield is compounded in the same way. Given: ${lnText(t)}${rootText(t)}. What is d1?`,
      conventions: ['The Black-Scholes model with a steady dividend yield is used.', STEPS4],
      hints: ['The yield is taken off the rate: r − q + σ² ÷ 2.'],
      working: [
        { title: 'Above the line', text: `${s4(t.ln)} + (${r} − ${d} + ${tidy(v)}² ÷ 2) × ${t.years} = ${s4(t.top)}` },
        { title: 'Below the line', text: `${tidy(v)} × ${Number.isInteger(t.root) ? '√1' : f4(t.root)} = ${f4(t.spread)}` },
        { title: 'd1', text: `${s4(t.top)} ÷ ${f4(t.spread)} = ${s4(t.d1)}` },
      ],
      explanation: `d1 is ${s4(t.d1)}. The dividend takes value out of the fund, so its price grows more slowly.`,
      answer: t.d1,
      errors: keyed(rng, [
        err(base.d1, 'Left out the dividend yield.', 'The price of the fund grows more slowly when it pays out dividends.'),
        err((t.ln + (r + d + (v * v) / 2) * t.years) / t.spread, 'Added the yield to the rate.', 'The dividend leaves the fund, so the yield is taken off.'),
        err(t.d2, 'Gave d2.', 'd2 is smaller by σ × √t.'),
        err((t.ln + (r - d) * t.years) / t.spread, 'Left out the variance.', 'Half the variance is added.'),
        err((t.ln + (r - d + v * v) * t.years) / t.spread, 'Used the whole variance.', 'Half of it is added to the rate.'),
      ].filter((e) => Math.abs(e.value - t.d1) > 0.004), 4),
    };
  }, 60),
  check(q) {
    const t = readTerms(q);
    return termsOf(t.spot, t.strike, t.months, t.ratePct, t.vol, t.spot, grab(q, /dividend yield of (\d+)%/)).d1;
  },
});

export const distanceTemplates: Template[] = [d1, d2, negative, line, chance, withYield].map((t) => twoMarks(t as Template));
