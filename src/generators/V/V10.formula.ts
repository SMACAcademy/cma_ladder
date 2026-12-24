/** V10 figure templates on the Black-Scholes value of a real option (c6). Areas and factors are given, as in an exam. */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { areaBelow, callFromAreas, distances, putFromAreas } from '@/engine/investment/realOptions';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { err, figureTemplate, grab } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';
import type { Rng } from '../rng';
import { LAKHS, at, dec, keyed, lakh, lakhs, patiently, pickPlant, rowsOf, tidy, twoMarks } from './V10.shared';

const HELD = 'The right can be used only on its last day. No cash flow is lost before then.';
const PLAIN: OptionFormat = { dp: 2, text: (n) => dec(n), roundingNote: 'Figures in the options are rounded to two decimal places.' };
const n4 = (z: number) => roundTo(areaBelow(z), 4);
/** Area between the middle and z, as printed in the other kind of table. */
const mid4 = (z: number) => roundTo(Math.abs(areaBelow(z) - 0.5), 4);
const z2 = (z: number) => `${z < 0 ? '−' : ''}${dec(Math.abs(z))}`;

/** Terms of a right with distances taken to two decimals, away from the edge of rounding. */
function pickTerms(rng: Rng) {
  const worth = rng.step(40, 160, 5);
  const price = rng.step(40, 180, 5);
  const [years, ratePct, volatilityPct] = [rng.pick([1, 2, 3, 4]), rng.pick([5, 6, 8, 10]), rng.pick([30, 35, 40, 45, 50])];
  if (worth === price || Math.abs(Math.log(worth / price)) > 0.5) return null;
  const t = { worth, price, years, ratePct, volatilityPct };
  const ln = roundTo(Math.log(worth / price), 4);
  const root = roundTo(Math.sqrt(years), 4);
  const s = volatilityPct / 100;
  const raw = (ln + (ratePct / 100 + (s * s) / 2) * years) / (s * root);
  const [d1, d2] = [roundTo(raw, 2), roundTo(roundTo(raw, 2) - roundTo(s * root, 2), 2)];
  const exact = distances(t);
  const edge = (x: number) => Math.abs(Math.abs(x * 100 - Math.floor(x * 100)) - 0.5);
  if (edge(raw) < 0.1 || edge(s * root) < 0.1 || Math.abs(exact.d1 - d1) > 0.0055 || Math.abs(exact.d2 - d2) > 0.0101) return null;
  return { ...t, ln, root, raw, d1, d2, factor: roundTo(Math.exp((-ratePct / 100) * years), 4) };
}

const call = figureTemplate({
  id: 'V10.second-stage-from-given-areas',
  conceptId: 'c6',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const t = pickTerms(rng);
    if (t === null || Math.abs(t.d1) < 0.05 || Math.abs(t.d2) < 0.05) return null;
    const [n1, n2] = [n4(t.d1), n4(t.d2)];
    const answer = callFromAreas(t.worth, t.price, t.factor, n1, n2);
    if (answer < 3) return null;
    return {
      text: `Once ${s.plan} runs, ${s.firm} may ${s.grow} at the end of year ${t.years}. This would cost ${lakh(t.price)} at that time. The cash flows from it are worth ${lakh(t.worth)} today. For the Black-Scholes formula an analyst has found N(d1) = ${dec(n1, 4)} and N(d2) = ${dec(n2, 4)}. At the risk-free rate, ₹ 1 due at the end of year ${t.years} is worth ₹ ${dec(t.factor, 4)} today. What is the right to grow worth?`,
      conventions: [HELD],
      hints: ['Value of a call = S × N(d1) − present value of X × N(d2).', 'Which sum is S here, and which is X?'],
      working: [
        { title: 'Cash flows', text: `S × N(d1) = ${lakh(t.worth)} × ${dec(n1, 4)} = ${lakh(t.worth * n1)}` },
        { title: 'Outlay', text: `${lakh(t.price)} × ${dec(t.factor, 4)} × ${dec(n2, 4)} = ${lakh(t.price * t.factor * n2)}` },
        { title: 'Right', text: `${lakh(t.worth * n1)} − ${lakh(t.price * t.factor * n2)} = ${lakh(answer)}` },
      ],
      explanation: `The right is worth ${lakh(answer)}. Its “share price” is the present value of the cash flows, and its exercise price is the later outlay.`,
      answer,
      errors: keyed(rng, [
        err(t.worth * n1 - t.price * n2, 'Did not discount the outlay.', `It is due at the end of year ${t.years}.`),
        err(t.worth * n2 - t.price * t.factor * n1, 'Exchanged the two areas.', 'N(d1) goes with the cash flows, N(d2) with the outlay.'),
        err(t.worth - t.price * t.factor, 'Left out the areas.', 'This is the value of a duty to grow, not of a right.'),
        err((t.worth - t.price * t.factor) * n1, 'Used one area for both parts.', 'The outlay is weighed with N(d2).'),
        err(t.worth * n1 * t.factor - t.price * t.factor * n2, 'Discounted the cash flows again.', 'Their worth is given in money of today.'),
        err(t.worth * n1, 'Left out the outlay.', 'It has to be paid when the right is used.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check(q) {
    const [price = NaN, worth = NaN] = lakhs(q);
    return callFromAreas(worth, price, grab(q, /is worth ₹ (0\.\d+) today/), grab(q, /N\(d1\) = (0\.\d+)/), grab(q, /N\(d2\) = (0\.\d+)/));
  },
});

const distance = figureTemplate({
  id: 'V10.d1-of-a-later-stage',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const t = pickTerms(rng);
    if (t === null || t.d1 < 0.15 || t.d1 > 2) return null;
    const v = t.volatilityPct / 100;
    const [r, half] = [t.ratePct / 100, tidy((v * v) / 2)];
    const top = tidy(t.ln + (r + half) * t.years);
    return {
      text: `${s.firm} may ${s.grow} at the end of year ${t.years} for ${lakh(t.price)}. The cash flows from this step are worth ${lakh(t.worth)} today, and the standard deviation of their yearly return is ${t.volatilityPct}%. The risk-free rate is ${t.ratePct}% a year, compounded continuously. The natural logarithm of ${t.worth} ÷ ${t.price} is ${t.ln < 0 ? '−' : ''}${dec(Math.abs(t.ln), 4)}.${Number.isInteger(t.root) ? '' : ` The square root of ${t.years} is ${dec(t.root, 4)}.`} What is d1 in the Black-Scholes formula?`,
      hints: ['d1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t)', 'Write the rate and the standard deviation as decimals.'],
      working: [
        { title: 'Half the variance', text: `${tidy(v)}² ÷ 2 = ${half}` },
        { title: 'Above the line', text: `${t.ln < 0 ? '−' : ''}${dec(Math.abs(t.ln), 4)} + (${r} + ${half}) × ${t.years} = ${top}` },
        { title: 'Below the line', text: `${tidy(v)} × √${t.years} = ${dec(v * t.root, 4)}` },
        { title: 'd1', text: `${top} ÷ ${dec(v * t.root, 4)} = ${dec(t.raw)}` },
      ],
      explanation: `d1 is ${dec(t.raw)}. From it, d2 = d1 − σ × √t = ${z2(t.d2)}. The areas to the left of both are then read from the table.`,
      answer: t.raw,
      errors: keyed(rng, [
        err((t.ln + (r - half) * t.years) / (v * t.root), 'Took half the variance off.', 'This gives d2. In d1 it is added.'),
        err((t.ln + (r + v * v) * t.years) / (v * t.root), 'Used the whole variance.', 'Half of it belongs in the formula.'),
        err((t.ln + r * t.years) / (v * t.root), 'Left out the variance.', 'Half the variance is added to the rate.'),
        err((-t.ln + (r + half) * t.years) / (v * t.root), 'Took the logarithm of X ÷ S.', 'The worth of the cash flows stands on top.'),
        err(top / (v * t.years), 'Divided by σ × t.', 'The time stands under the root there.'),
        err((t.ln + (r + half)) / v, 'Left out the time.', `The right runs for ${t.years} years.`),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check(q) {
    const [price = NaN, worth = NaN] = lakhs(q);
    return distances({ worth, price, years: grab(q, /end of year (\d)/), ratePct: grab(q, /risk-free rate is (\d+)%/), volatilityPct: grab(q, /yearly return is (\d+)%/) }).d1;
  },
});

const put = figureTemplate({
  id: 'V10.promise-to-buy-by-the-formula',
  conceptId: 'c6',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const t = pickTerms(rng);
    // One pattern of signs at a time would make the reading of the table a habit, so d2 may lie on either side.
    if (t === null || t.d1 < 0.1 || Math.abs(t.d2) < 0.05 || (t.d2 < 0) !== rng.pick([true, false])) return null;
    const [a1, a2] = [mid4(t.d1), mid4(t.d2)];
    const [left1, left2] = [tidy(0.5 - a1), tidy(t.d2 > 0 ? 0.5 - a2 : 0.5 + a2)];
    const pv = t.price * t.factor;
    const answer = pv * left2 - t.worth * left1;
    if (answer < 3) return null;
    const wrong2 = tidy(1 - left2);
    return {
      text: `${s.firm} is buying ${s.plan}. Its cash flows are worth ${lakh(t.worth)} today. The seller promises to take it back for ${lakh(t.price)} at the end of year ${t.years} if the firm then wants to return it. For the Black-Scholes formula, d1 = ${z2(t.d1)} and d2 = ${z2(t.d2)}. The area under the normal curve **between the middle and** ${dec(Math.abs(t.d1))} is ${dec(a1, 4)}, and between the middle and ${dec(Math.abs(t.d2))} it is ${dec(a2, 4)}. At the risk-free rate, ₹ 1 due at the end of year ${t.years} is worth ₹ ${dec(t.factor, 4)} today. What is the promise worth?`,
      conventions: ['The right can be used only on its last day. The plant pays out no cash before then.'],
      hints: ['Value of a put = present value of X × N(−d2) − S × N(−d1).', 'N counts from the far left. The middle lies at 0.5.'],
      working: [
        { title: 'Areas', text: `N(−d1) = 0.5 − ${dec(a1, 4)} = ${dec(left1, 4)}. N(−d2) = 0.5 ${t.d2 > 0 ? '−' : '+'} ${dec(a2, 4)} = ${dec(left2, 4)}` },
        { title: 'Price', text: `${lakh(t.price)} × ${dec(t.factor, 4)} × ${dec(left2, 4)} = ${lakh(pv * left2)}` },
        { title: 'Plant given up', text: `${lakh(t.worth)} × ${dec(left1, 4)} = ${lakh(t.worth * left1)}` },
        { title: 'Promise', text: `${lakh(pv * left2)} − ${lakh(t.worth * left1)} = ${lakh(answer)}` },
      ],
      explanation: `The promise is worth ${lakh(answer)}. It is a put: the firm may give back the plant and receive a fixed price.`,
      answer,
      errors: keyed(rng, [
        err(t.worth * (1 - left1) - pv * (1 - left2), 'Worked out a call.', 'The firm may sell the plant, not buy it.'),
        err(pv * wrong2 - t.worth * left1, 'Took d2 on the wrong side of the middle.', `N(−d2) is ${dec(left2, 4)}.`),
        err(t.price * left2 - t.worth * left1, 'Did not discount the price.', `It is received at the end of year ${t.years}.`),
        err(pv * a2 - t.worth * a1, 'Used the printed areas as they are.', 'They begin at the middle. The formula needs them from the far left.'),
        err(pv * left2, 'Left out the plant that is given up.', 'Its worth, weighed with N(−d1), is taken off.'),
        err(pv - t.worth, 'Left out the areas.', 'This is the value of a duty to sell, not of a right.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 200),
  check(q) {
    const [worth = NaN, price = NaN] = lakhs(q);
    const far = (sign: string | undefined, a: number) => 0.5 + (sign === '−' ? -1 : 1) * a;
    const m = /d1 = (−?)([\d.]+\d) and d2 = (−?)([\d.]+\d)\./.exec(q.prompt.text);
    const [a1, a2] = [grab(q, /middle and\*\* [\d.]+ is (0\.\d+)/), grab(q, /middle and [\d.]+ it is (0\.\d+)/)];
    return putFromAreas(worth, price, grab(q, /is worth ₹ (0\.\d+) today/), far(m?.[1], a1), far(m?.[3], a2));
  },
});

const areaTable = (zs: readonly number[]) => table(['z', 'Area to the left of z'], zs.map((z) => [z2(z), dec(n4(z), 4)]));
const readZ = (s: string | undefined) => (s?.startsWith('−') ? -1 : 1) * Number((s ?? '').replace('−', ''));

const twoStages = figureTemplate({
  id: 'V10.plan-in-two-stages-by-the-formula',
  conceptId: 'c6',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const t = pickTerms(rng);
    if (t === null || t.years === 2 || t.years === 3 || Math.abs(t.d1 + t.d2) < 0.03) return null;
    const v = t.volatilityPct / 100;
    const [n1, n2] = [n4(t.d1), n4(t.d2)];
    const right = callFromAreas(t.worth, t.price, t.factor, n1, n2);
    const npv = -rng.int(2, 14);
    const answer = right + npv;
    if (answer < 1.5) return null;
    const minusHalf = roundTo((t.ln + (t.ratePct / 100 - (v * v) / 2) * t.years) / (v * t.root), 2);
    const plusRoot = roundTo(t.d1 + v * t.root, 2);
    const zs = [...new Set([t.d1, t.d2, minusHalf, plusRoot, -t.d1, -t.d2].map((z) => roundTo(z, 2)))].sort((a, b) => a - b);
    const other = callFromAreas(t.worth, t.price, t.factor, n1, n4(plusRoot));
    return {
      text: `By itself, ${s.plan} of ${s.firm} has an NPV of ${lakh(npv)}. It opens the way to a second stage: at the end of year ${t.years} the firm may ${s.grow} for ${lakh(t.price)}. The cash flows of the second stage are worth ${lakh(t.worth)} today, with a standard deviation of ${t.volatilityPct}% a year. The risk-free rate is ${t.ratePct}% a year, compounded continuously: ₹ 1 due at the end of year ${t.years} is worth ₹ ${dec(t.factor, 4)} today. The natural logarithm of ${t.worth} ÷ ${t.price} is ${t.ln < 0 ? '−' : ''}${dec(Math.abs(t.ln), 4)}. What is the whole plan worth by the Black-Scholes formula?`,
      tables: [areaTable(zs)],
      conventions: ['Round d1 and d2 to two decimals.', HELD],
      hints: ['First d1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t), then d2 = d1 − σ × √t.', 'Add the right to the NPV of the first stage. Mind the sign.'],
      working: [
        { title: 'd1', text: `[${t.ln < 0 ? '−' : ''}${dec(Math.abs(t.ln), 4)} + (${t.ratePct / 100} + ${tidy((v * v) / 2)}) × ${t.years}] ÷ (${tidy(v)} × ${t.root}) = ${z2(t.d1)}` },
        { title: 'd2', text: `${z2(t.d1)} − ${tidy(v * t.root)} = ${z2(t.d2)}` },
        { title: 'Right', text: `${lakh(t.worth)} × ${dec(n1, 4)} − ${lakh(t.price)} × ${dec(t.factor, 4)} × ${dec(n2, 4)} = ${lakh(right)}` },
        { title: 'Whole plan', text: `${lakh(npv)} + ${lakh(right)} = ${lakh(answer)}` },
      ],
      explanation: `The plan is worth ${lakh(answer)}. The first stage loses ${lakh(-npv)}, but it buys a right worth ${lakh(right)}.`,
      answer,
      errors: keyed(rng, [
        err(right, 'Left out the first stage.', `It has an NPV of ${lakh(npv)}.`),
        err(right - npv, 'Dropped the sign of the first stage.', 'Its loss is taken off.'),
        err(t.worth * n1 - t.price * n2 + npv, 'Did not discount the later outlay.', `It is due at the end of year ${t.years}.`),
        err(callFromAreas(t.worth, t.price, t.factor, n1, n1) + npv, 'Used N(d1) for both parts.', `The outlay is weighed with N(d2) = ${dec(n2, 4)}.`),
        err(other + npv, 'Added σ × √t to find d2.', 'It is taken off.'),
        err(t.worth - t.price * t.factor + npv, 'Treated the second stage as a duty.', 'The firm will leave it alone if things go badly.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 200),
  check(q: McqQuestion) {
    const [npv = NaN, price = NaN, worth = NaN] = lakhs(q);
    const [years, vol] = [grab(q, /end of year (\d)/), grab(q, /standard deviation of (\d+)%/) / 100];
    const { d1 } = distances({ worth, price, years, ratePct: grab(q, /risk-free rate is (\d+)%/), volatilityPct: vol * 100 });
    const area = (z: number) => Number(at(rowsOf(q).find((r) => Math.abs(readZ(r[0]) - z) < 1e-9) ?? ['', 'NaN'], 1));
    const one = roundTo(d1, 2);
    return npv + callFromAreas(worth, price, grab(q, /is worth ₹ (0\.\d+) today/), area(one), area(roundTo(one - vol * Math.sqrt(years), 2)));
  },
});

export const formulaTemplates: Template[] = [call, distance, put, twoStages].map((t) => twoMarks(t as Template));
