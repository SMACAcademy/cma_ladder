/** R07 figure templates on the value of calls and puts: from areas, from the table, with dividends, and implied volatility. */
import { callFromAreas, putFromAreas } from '@/engine/investment/realOptions';
import { modelValue } from '@/engine/markets/optionModels';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { OptionFormat } from '../shared/objective';
import { PAISE, dec, err, f4, figureTemplate, grab, keyed, p2, patiently, pickPerson, pickShare, rs, sums, twoMarks } from './R04.shared';
import { LEFT_NOTE, LINE, NO_DIVIDEND, TWO, clean, clear, d1Steps, factorText, fourRows, lnText, n4, nosText, optionText, pickTerms, r2, r4, ratesText, readArea, readTerms, rootText, smooth, termsOf, twoRows, type Terms } from './R07.shared';

const LAST = 'Use the figures as given and round only the last one.';
const call = (t: Terms, n1: number, n2: number) => callFromAreas(t.base, t.strike, t.factor, n1, n2);
const put = (t: Terms, n1: number, n2: number) => putFromAreas(t.base, t.strike, t.factor, n1, n2);
/**
 * Distractors that a learner with a finer table cannot mistake for the answer: that figure lies near the exact value, and
 * the printed answer has to stay the nearest one. Null if the short way of the table is too far off.
 */
const apart = (t: Terms, answer: number): ((x: number) => boolean) | null => {
  const exact = modelValue('call', { spot: t.base, strike: t.strike, years: t.years, ratePct: t.ratePct, volatilityPct: t.vol });
  const off = Math.abs(answer - exact);
  return off > 2 ? null : (x) => Math.abs(x - exact) > 2 * off + 0.5 && Math.abs(x - answer) > 0.5;
};
const money = (x: number) => p2(x).replace('₹ ', '');

const fromAreas = figureTemplate({
  id: 'R07.call-from-given-areas',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PAISE,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null) return null;
    const [n1, n2] = [n4(r2(t.d1)), n4(r2(t.d2))];
    const answer = call(t, n1, n2);
    if (answer < 8) return null;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)}. ${optionText('call', t)} In the Black-Scholes model N(d1) = ${f4(n1)} and N(d2) = ${f4(n2)}. ${factorText(t)}. What is the call worth?`,
      conventions: [NO_DIVIDEND, LAST],
      hints: ['Call = S × N(d1) − X × e^(−rt) × N(d2)'],
      working: [
        { title: 'Share part', text: `${t.spot} × ${f4(n1)} = ${p2(t.spot * n1)}` },
        { title: 'Exercise price part', text: `${t.strike} × ${f4(t.factor)} × ${f4(n2)} = ${p2(t.strike * t.factor * n2)}` },
        { title: 'Call', text: `The difference is ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. Read it as a copy: ${f4(n1)} shares, paid for in part with a loan of ${p2(t.strike * t.factor * n2)}.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(t.base * n1 - t.strike * t.factor * t.factor * n2, 'Discounted the exercise price twice.', 'One factor brings it back to today.'),
        err(answer + Math.max(0, t.spot - t.strike), 'Added the inner value once more.', 'The formula gives the whole value, time value and inner value together.'),
        err(t.spot * n1 - t.strike * n2, 'Did not discount the exercise price.', `It is paid only in ${t.months} months.`),
        err(t.spot * n2 - t.strike * t.factor * n1, 'Exchanged the two areas.', 'N(d1) goes with the share, N(d2) with the exercise price.'),
        err(put(t, n1, n2), 'Valued the put.', 'The put uses 1 − N(d1) and 1 − N(d2).'),
        err((t.spot * n1 - t.strike * n2) * t.factor, 'Discounted the share too.', 'Its price is money of today.'),
        err(t.spot * n1 - (t.strike / t.factor) * n2, 'Divided by the factor.', 'A sum due later is worth less today.'),
        err(Math.abs(t.spot - t.strike * t.factor), 'Left out the areas.', 'This is the lower limit of the call, if it is above nil.'),
      ].filter((e) => e.value > 0.5 && Math.abs(e.value - answer) > 0.2)), 3),
    };
  }, 80),
  check(q) {
    const [s, k] = sums(q) as [number, number];
    return callFromAreas(s, k, grab(q, /is worth ₹ (0\.\d+) today/), grab(q, /N\(d1\) = (0\.\d+)/), grab(q, /N\(d2\) = (0\.\d+)/));
  },
});

const putDirect = figureTemplate({
  id: 'R07.put-from-given-areas',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null) return null;
    const [n1, n2] = [n4(r2(t.d1)), n4(r2(t.d2))];
    const answer = put(t, n1, n2);
    if (answer < 6) return null;
    const c = call(t, n1, n2);
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)}. ${optionText('put', t)} In the Black-Scholes model N(d1) = ${f4(n1)} and N(d2) = ${f4(n2)}. ${factorText(t)}. What is the put worth?`,
      conventions: [NO_DIVIDEND, LAST],
      hints: ['Put = X × e^(−rt) × N(−d2) − S × N(−d1), with N(−d) = 1 − N(d)'],
      working: [
        { title: 'Areas', text: `N(−d1) = 1 − ${f4(n1)} = ${f4(1 - n1)}, N(−d2) = 1 − ${f4(n2)} = ${f4(1 - n2)}` },
        { title: 'Put', text: `${t.strike} × ${f4(t.factor)} × ${f4(1 - n2)} − ${t.spot} × ${f4(1 - n1)} = ${p2(answer)}` },
        { title: 'Test by parity', text: `Call ${p2(c)} + ${money(t.strike * t.factor)} − ${t.spot} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. Both ways lead to the same value: directly, or through the call and put-call parity.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(t.strike * t.factor * t.factor * (1 - n2) - t.base * (1 - n1), 'Discounted the exercise price twice.', 'One factor brings it back to today.'),
        err((t.strike * t.factor - t.spot) * (1 - n2), 'Used N(−d2) for both parts.', 'The share goes with N(−d1).'),
        err(c, 'Valued the call.', 'The put uses the areas on the other side: 1 − N(d1) and 1 − N(d2).'),
        err(t.strike * (1 - n2) - t.spot * (1 - n1), 'Did not discount the exercise price.', `It is received only in ${t.months} months.`),
        err(Math.abs(t.strike * t.factor * (1 - n1) - t.spot * (1 - n2)), 'Exchanged the two areas.', 'N(−d2) goes with the exercise price.'),
        err(Math.abs(t.strike * t.factor * n2 - t.spot * (1 - n1)), 'Turned one area only.', 'Both areas are taken off 1.'),
        err((t.strike * (1 - n2) - t.spot * (1 - n1)) * t.factor, 'Discounted the share too.', 'Its price is money of today.'),
      ].filter((e) => e.value > 0.5 && Math.abs(e.value - answer) > 0.2)), 3),
    };
  }, 80),
  check(q) {
    const [s, k] = sums(q) as [number, number];
    return putFromAreas(s, k, grab(q, /is worth ₹ (0\.\d+) today/), grab(q, /N\(d1\) = (0\.\d+)/), grab(q, /N\(d2\) = (0\.\d+)/));
  },
});

const wholeCall = figureTemplate({
  id: 'R07.call-with-the-table',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null) return null;
    const [z1, z2] = [r2(t.d1), r2(t.d2)];
    const [n1, n2] = [n4(z1), n4(z2)];
    const answer = call(t, n1, n2);
    const far = apart(t, answer);
    if (answer < 10 || far === null) return null;
    const pv = t.strike * t.factor;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)}. ${optionText('call', t)} ${ratesText(t)} Given: ${lnText(t)}${rootText(t)}. ${factorText(t)}. What is the call worth?`,
      tables: [twoRows(t.d1, t.d2)],
      conventions: [NO_DIVIDEND, TWO, LEFT_NOTE],
      hints: ['d1, then d2 = d1 − σ × √t, then the two areas.', 'Call = S × N(d1) − X × e^(−rt) × N(d2)'],
      working: [...d1Steps(t), { title: 'Areas', text: `N(d1) = ${f4(n1)}, N(d2) = ${f4(n2)}` }, { title: 'Call', text: `${t.spot} × ${f4(n1)} − ${t.strike} × ${f4(t.factor)} × ${f4(n2)} = ${p2(answer)}` }],
      explanation: `${p2(answer)}. Of this, ${p2(Math.max(0, t.spot - t.strike))} is inner value and the rest time value.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(t.base * n1 - t.strike * t.factor * t.factor * n2, 'Discounted the exercise price twice.', 'One factor brings it back to today.'),
        err(answer + Math.max(0, t.spot - t.strike), 'Added the inner value once more.', 'The formula gives the whole value, time value and inner value together.'),
        err(t.spot * n1 - t.strike * n2, 'Did not discount the exercise price.', `It is paid only in ${t.months} months.`),
        err(t.spot * n4(r2(t.d1 + t.spread)) - pv * n1, 'Added σ × √t to d1 and exchanged the areas.', 'd2 is the smaller of the two and goes with the exercise price.'),
        err(put(t, n1, n2), 'Valued the put.', 'The put uses 1 − N(d1) and 1 − N(d2).'),
        ...(z1 < 0 ? [err(t.spot * (1 - n1) - pv * (1 - n2), 'Forgot the minus signs of d1 and d2.', 'For a d below nil the area is below one half.')] : z2 < 0 ? [err(t.spot * n1 - pv * (1 - n2), 'Forgot the minus sign of d2.', 'For a d below nil the area is below one half.')] : []),
        err(Math.max(0, t.spot - pv), 'Left out the areas.', 'This is only the lower limit of the call.'),
        err(t.spot * n1 - (t.strike / t.factor) * n2, 'Divided by the factor.', 'A sum due later is worth less today.'),
      ].filter((e) => e.value > 1 && far(e.value))), 3),
    };
  }, 80),
  check(q) {
    const t = readTerms(q);
    return callFromAreas(t.spot, t.strike, grab(q, /is worth ₹ (0\.\d+) today/), readArea(q, r2(t.d1)), readArea(q, r2(t.d2)));
  },
});

const wholePut = figureTemplate({
  id: 'R07.put-between-the-rows',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null || !clear(t.d1) || !clear(t.d2)) return null;
    const [n1, n2] = [smooth(t.d1), smooth(t.d2)];
    const answer = put(t, n1, n2);
    if (answer < 10) return null;
    const pv = t.strike * t.factor;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)}. ${optionText('put', t)} ${ratesText(t)} Given: ${lnText(t)}${rootText(t)}. ${factorText(t)}. What is the put worth?`,
      tables: [fourRows(t.d1, t.d2)],
      conventions: [NO_DIVIDEND, LINE, LEFT_NOTE],
      hints: ['Find N(d1) and N(d2) between the rows first.', 'Put = X × e^(−rt) × N(−d2) − S × N(−d1)'],
      working: [...d1Steps(t), { title: 'Areas', text: `N(d1) = ${f4(n1)}, N(d2) = ${f4(n2)}. So N(−d1) = ${f4(1 - n1)}, N(−d2) = ${f4(1 - n2)}` }, { title: 'Put', text: `${t.strike} × ${f4(t.factor)} × ${f4(1 - n2)} − ${t.spot} × ${f4(1 - n1)} = ${p2(answer)}` }],
      explanation: `${p2(answer)}. Parity gives the same: the call is worth ${p2(call(t, n1, n2))}.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(t.strike * t.factor * t.factor * (1 - n2) - t.base * (1 - n1), 'Discounted the exercise price twice.', 'One factor brings it back to today.'),
        err((t.strike * t.factor - t.spot) * (1 - n2), 'Used N(−d2) for both parts.', 'The share goes with N(−d1).'),
        err(call(t, n1, n2), 'Valued the call.', 'The put uses the areas on the other side: 1 − N(d1) and 1 − N(d2).'),
        err(t.strike * (1 - n2) - t.spot * (1 - n1), 'Did not discount the exercise price.', `It is received only in ${t.months} months.`),
        err(Math.abs(pv * (1 - n1) - t.spot * (1 - n2)), 'Exchanged the two areas.', 'N(−d2) goes with the exercise price.'),
        err(Math.max(0, pv - t.spot), 'Left out the areas.', 'This is only the lower limit of the put.'),
        err(call(t, n1, n2) + t.strike - t.spot, 'Used parity without discounting the exercise price.', 'Put = call + present value of X − share.'),
      ].filter((e) => e.value > 1 && Math.abs(e.value - answer) > 0.4)), 3),
    };
  }, 80),
  check(q) {
    const t = readTerms(q);
    return putFromAreas(t.spot, t.strike, grab(q, /is worth ₹ (0\.\d+) today/), readArea(q, t.d1), readArea(q, t.d2));
  },
});

const less = figureTemplate({
  id: 'R07.share-price-without-its-dividends',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PAISE,
  build: patiently((rng) => {
    const s = rng.step(200, 900, 10);
    const r = rng.pick([6, 7, 8, 9, 10]);
    const [a, b] = rng.pick([[1, 4], [2, 5], [2, 8], [3, 9], [1, 7], [3, 6]] as const);
    const end = rng.int(a + 1, b + 3);
    if (end === b) return null;
    const [d1, d2] = [rng.int(4, 14), rng.int(4, 14)];
    const [f1, f2] = [a, b].map((m) => r4(Math.exp((-r / 100) * (m / 12)))) as [number, number];
    const both = end > b;
    const pv = d1 * f1 + (both ? d2 * f2 : 0);
    const answer = s - pv;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. It will pay a dividend of ${rs(d1)} in ${a} ${a === 1 ? 'month' : 'months'} and one of ${rs(d2)} in ${b} months. ₹ 1 due then is worth ₹ ${f4(f1)} and ₹ ${f4(f2)} today. A European call on the share ends in ${end} months. Which share price goes into the Black-Scholes formula?`,
      conventions: ['The dividends are sure. Round only the last figure.'],
      hints: ['Which dividends leave the firm before the call ends?', 'Take off their present value.'],
      working: [
        { title: 'Dividends that count', text: both ? 'Both are paid before the call ends' : `Only the first; the second comes in ${b} months, after the call has ended` },
        { title: 'Present value', text: `${d1} × ${f4(f1)}${both ? ` + ${d2} × ${f4(f2)}` : ''} = ${p2(pv)}` },
        { title: 'Share price', text: `${s} − ${money(pv)} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. The holder of the call will not get these dividends, so their worth is taken off.`,
      answer,
      errors: keyed(rng, [
        err(s - (both ? d1 * f1 : d1 * f1 + d2 * f2), both ? 'Took off the first dividend only.' : 'Took off both dividends.', both ? `The second is paid in ${b} months, before the call ends.` : `The second is paid in ${b} months. The call has ended by then.`),
        err(s + pv, 'Added the dividends.', 'They leave the firm before the call can be used.'),
        err(s - d1 - (both ? d2 : 0), 'Took off the dividends undiscounted.', 'They are paid later. Their present value counts.'),
        err(s, 'Left the dividends out.', 'They lower the price that the holder of the call can hope for.'),
        err(s - d2 * f2, 'Took off the second dividend only.', both ? 'The first is paid before the call ends, too.' : 'It is the first one that is paid before the call ends.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.02), 5),
    };
  }, 60),
  check(q) {
    const [s, a, b] = sums(q) as [number, number, number];
    const f = /is worth ₹ (0\.\d+) and ₹ (0\.\d+) today/.exec(q.prompt.text);
    const m = [...q.prompt.text.matchAll(/in (\d+) months?/g)].map((x) => Number(x[1])) as [number, number, number];
    return s - (m[0] < m[2] ? a * Number(f?.[1]) : 0) - (m[1] < m[2] ? b * Number(f?.[2]) : 0);
  },
});

const yieldCall = figureTemplate({
  id: 'R07.option-with-a-dividend-yield',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const base = pickTerms(rng);
    if (base === null || base.months < 6) return null;
    const y = rng.pick([2, 3, 4, 5]);
    const t = termsOf(base.spot, base.strike, base.months, base.ratePct, base.vol, base.spot, y);
    const kind = rng.pick(['call', 'put'] as const);
    const [n1, n2] = [n4(r2(t.d1)), n4(r2(t.d2))];
    const g = r4(Math.exp((-y / 100) * t.years));
    const s = t.spot * g;
    const pv = t.strike * t.factor;
    const v = (k: 'call' | 'put', share: number, x: number) => (k === 'call' ? share * n1 - x * n2 : x * (1 - n2) - share * (1 - n1));
    const answer = v(kind, s, pv);
    if (answer < 8) return null;
    const isCall = kind === 'call';
    return {
      text: `One unit of an index fund costs ${rs(t.spot)} and pays a dividend yield of ${y}% a year. ${optionText(kind, t)} With the yield taken into account, N(d1) = ${f4(n1)} and N(d2) = ${f4(n2)}. For these ${t.months} months the factor e^(−qt) of the yield is ${f4(g)}, and the factor e^(−rt) of the risk-free rate is ${f4(t.factor)}. What is the ${kind} worth?`,
      conventions: ['The Black-Scholes model with a steady dividend yield is used.', LAST],
      hints: ['Put S × e^(−qt) in the place of S.'],
      working: [
        { title: 'Price of the fund without the yield', text: `${t.spot} × ${f4(g)} = ${p2(s)}` },
        { title: isCall ? 'Call' : 'Put', text: isCall ? `${money(s)} × ${f4(n1)} − ${t.strike} × ${f4(t.factor)} × ${f4(n2)} = ${p2(answer)}` : `${t.strike} × ${f4(t.factor)} × ${f4(1 - n2)} − ${money(s)} × ${f4(1 - n1)} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. A dividend yield makes calls cheaper and puts dearer.`,
      answer,
      errors: keyed(rng, [
        err(v(kind, t.spot, pv), 'Left out the factor of the yield.', 'The holder of the option does not receive the dividends.'),
        err(v(kind, t.spot * t.factor, t.strike * g), 'Exchanged the two factors.', 'The yield goes with the fund, the risk-free rate with the exercise price.'),
        err(v(isCall ? 'put' : 'call', s, pv), `Valued the ${isCall ? 'put' : 'call'}.`, isCall ? 'The call uses N(d1) and N(d2) as they are.' : 'The put uses 1 − N(d1) and 1 − N(d2).'),
        err(v(kind, s, t.strike), 'Did not discount the exercise price.', `It changes hands only in ${t.months} months.`),
        err(v(kind, t.spot / g, pv), 'Divided by the factor of the yield.', 'The dividends lower the price that counts.'),
      ].filter((e) => e.value > 0.5 && Math.abs(e.value - answer) > 0.1), 5),
    };
  }, 80),
  check(q) {
    const [s, k] = sums(q) as [number, number];
    const [n1, n2] = [grab(q, /N\(d1\) = (0\.\d+)/), grab(q, /N\(d2\) = (0\.\d+)/)];
    const [g, f] = [grab(q, /yield is (0\.\d+), and/), grab(q, /risk-free rate is (0\.\d+)\./)];
    return /European call/.test(q.prompt.text) ? callFromAreas(s * g, k, f, n1, n2) : putFromAreas(s * g, k, f, n1, n2);
  },
});

const sumCall = figureTemplate({
  id: 'R07.call-on-a-share-with-a-dividend',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng) => {
    const u = pickTerms(rng);
    if (u === null || u.months < 6) return null;
    const m = rng.pick([2, 3, 4]);
    const d = rng.int(6, 18);
    const fd = r4(Math.exp((-u.ratePct / 100) * (m / 12)));
    const base = r2(u.spot - d * fd);
    const t = termsOf(u.spot, u.strike, u.months, u.ratePct, u.vol, base);
    if (!clean(t)) return null;
    const [n1, n2] = [n4(r2(t.d1)), n4(r2(t.d2))];
    const answer = call(t, n1, n2);
    const pv = t.strike * t.factor;
    const far = apart(t, answer);
    if (answer < 10 || far === null) return null;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(t.spot)} and will pay a dividend of ${rs(d)} in ${m} months. ₹ 1 due then is worth ₹ ${f4(fd)} today. ${optionText('call', t)} ${ratesText(t)} ${factorText(t)}. Given: ${lnText(t, nosText(base))}${rootText(t)}. What is the call worth?`,
      tables: [twoRows(t.d1, t.d2)],
      conventions: ['The Black-Scholes model is used on the share price less the present value of the dividend, to two decimal places.', TWO, LEFT_NOTE],
      hints: ['Take the present value of the dividend off the share price first. Use the new price in the formula as well, not only in the logarithm.'],
      working: [{ title: 'Share price without the dividend', text: `${t.spot} − ${d} × ${f4(fd)} = ${p2(base)}` }, ...d1Steps(t), { title: 'Areas', text: `N(d1) = ${f4(n1)}, N(d2) = ${f4(n2)}` }, { title: 'Call', text: `${money(base)} × ${f4(n1)} − ${t.strike} × ${f4(t.factor)} × ${f4(n2)} = ${p2(answer)}` }],
      explanation: `${p2(answer)}. Someone who holds the call waits while the dividend goes to the owners of the share.`,
      answer,
      errors: keyed(rng, [
        err(t.spot * n1 - pv * n2, 'Used today’s share price in the last step.', 'The dividend has to be taken off there too.'),
        err(base * n1 - t.strike * n2, 'Did not discount the exercise price.', `It is paid only in ${t.months} months.`),
        err(put(t, n1, n2), 'Valued the put.', 'The put uses 1 − N(d1) and 1 − N(d2).'),
        err((t.spot + d * fd) * n1 - pv * n2, 'Added the dividend.', 'It leaves the firm before the call can be used.'),
        err(answer - d * fd * (1 - n1), 'Took the dividend off the call instead of the share.', 'The share price is lowered before the formula is used.'),
      ].filter((e) => e.value > 1 && far(e.value)), 3),
    };
  }, 80),
  check(q) {
    const t = readTerms(q);
    const base = r2(t.spot - grab(q, /dividend of ₹ ([\d,]+) in/) * grab(q, /due then is worth ₹ (0\.\d+) today/));
    const u = termsOf(t.spot, t.strike, t.months, t.ratePct, t.vol, base);
    return callFromAreas(base, t.strike, grab(q, /months is worth ₹ (0\.\d+) today/), readArea(q, r2(u.d1)), readArea(q, r2(u.d2)));
  },
});

const PC1: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Percentages in the options are rounded to one decimal place.' };
const implied = figureTemplate({
  id: 'R07.implied-volatility-between-two-values',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PC1,
  build: patiently((rng) => {
    const t = pickTerms(rng);
    if (t === null) return null;
    const kind = rng.pick(['call', 'put'] as const);
    const low = rng.pick([20, 24, 25, 28, 30]);
    const high = low + rng.pick([4, 5, 6, 8]);
    const value = (vol: number) => r2(modelValue(kind, { spot: t.spot, strike: t.strike, years: t.years, ratePct: t.ratePct, volatilityPct: vol }));
    const [a, b] = [value(low), value(high)];
    const quote = Math.round((a + rng.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8]) * (b - a)) * 2) / 2;
    const part = (quote - a) / (b - a);
    const answer = low + part * (high - low);
    if (a < 5 || part < 0.12 || part > 0.88 || Math.abs(part - 0.5) < 0.08 || Math.abs((answer * 10) % 1 - 0.5) < 0.05) return null;
    return {
      text: `A European ${kind} on the share of ${pickShare(rng)} is quoted at ${rs(quote)}. With a volatility of ${low}% the Black-Scholes model gives ${p2(a)}, with ${high}% it gives ${p2(b)}. ${pickPerson(rng)} goes along the straight line between the two values. Which volatility does the quote imply?`,
      hints: ['How far is the quote on its way from the first value to the second?'],
      working: [
        { title: 'Part of the way', text: `(${money(quote)} − ${money(a)}) ÷ (${money(b)} − ${money(a)}) = ${dec(part, 4)}` },
        { title: 'Volatility', text: `${low} + ${dec(part, 4)} × ${high - low} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `${toDecimals(answer, 1)}%. This is the implied volatility: the size of swings that makes the model agree with the market.`,
      answer,
      errors: keyed(rng, [
        err(high - part * (high - low), 'Counted from the wrong end.', `The quote is nearer to the value at ${part < 0.5 ? low : high}%.`),
        err((low + high) / 2, 'Took the middle of the two.', 'The quote is not in the middle of the two values.'),
        err((low * quote) / a, `Scaled ${low}% with the value.`, 'The value does not grow in proportion to the volatility.'),
        err((high * quote) / b, `Scaled ${high}% with the value.`, 'The value does not grow in proportion to the volatility.'),
        err(low + (quote - a), 'Took one rupee for one point of volatility.', 'The two values show how much one point is worth.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.15), 4),
    };
  }, 80),
  check(q) {
    const [quote, a, b] = sums(q) as [number, number, number];
    const [low, high] = [grab(q, /volatility of (\d+)% the/), grab(q, /, with (\d+)% it/)];
    return low + ((quote - a) / (b - a)) * (high - low);
  },
});

export const valueTemplates: Template[] = [fromAreas, putDirect, wholeCall, wholePut, less, yieldCall, sumCall, implied].map((t) => twoMarks(t as Template));
