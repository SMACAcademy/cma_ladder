/** V07 figure templates on certainty equivalents: the coefficient (c1), NPV from sure flows (c2), counting risk twice (c7). */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { lastCoefficientAtNil } from '@/engine/investment/riskMethods';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { RUPEES, readNumber } from '../shared/objective';
import { INDEX, LAKH, at, dec, f3, keyed, patiently, pickGroup, pickTwo, pickVenture, rowsOf, signed, signedTemplate, sumText, tidy, twoMarks, whole } from './V07.shared';

export const ENDS = 'Each flow comes at the end of its year. The outlay is paid now and is certain.';
const f = (x: number) => dec(x, 3);
const c2 = (x: number) => dec(x, 2);

/** Coefficients that fall from year to year, in steps of 0.05. */
export function falling(rng: { int(a: number, b: number): number }, n: number, top = 19): number[] {
  const out: number[] = [];
  let x = rng.int(16, top);
  for (let i = 0; i < n; i++) {
    out.push(x / 20);
    x -= rng.int(1, 3);
  }
  return out;
}

const swap = figureTemplate({
  id: 'V07.coefficient-from-a-sure-sum',
  conceptId: 'c1',
  difficulty: 'easy',
  format: INDEX,
  build(rng) {
    const v = pickVenture(rng);
    const p = rng.pick([30, 40, 60, 70, 80]);
    const [hi, lo] = [rng.int(12, 40) * LAKH, rng.int(2, 10) * LAKH];
    const mean = (p * hi + (100 - p) * lo) / 100;
    const answer = rng.int(55, 95) / 100;
    const sure = tidy(mean * answer);
    if (!whole(sure / 1000) || sure <= lo) return null;
    const y = rng.int(1, 4);
    return {
      text: `In year ${y}, ${v.plan} would bring ${v.firm} ${rupees(hi)} with a chance of ${p}%, and ${rupees(lo)} otherwise. The board says: “A sure ${rupees(sure)} in the same year would be just as good to us.” Which certainty equivalent coefficient does the board give to this flow?`,
      conventions: ['Give the coefficient to two decimal places.'],
      hints: ['What does the flow bring on average?', 'The coefficient is the sure sum for each rupee of the expected flow.'],
      working: [
        { title: 'Expected flow', text: `${p / 100} × ${rupees(hi)} + ${(100 - p) / 100} × ${rupees(lo)} = ${rupees(mean)}` },
        { title: 'Coefficient', text: `${rupees(sure)} ÷ ${rupees(mean)} = ${c2(answer)}` },
      ],
      explanation: `The coefficient is ${c2(answer)}. The board gives up ${Math.round(100 - 100 * answer)}% of the expected flow in return for certainty.`,
      answer,
      errors: keyed(rng, [
        err(sure / hi, 'Divided by the better result.', 'The coefficient compares the sure sum with the expected flow, which allows for the poorer result too.'),
        err((2 * sure) / (hi + lo), 'Took a plain average of the two results.', `They are not equally likely: ${p}% and ${100 - p}%.`),
        err(1 - answer, 'Gave the part that is cut off.', 'This is the price of the risk. The coefficient is the part that is left.'),
        err(mean / sure, 'Turned the fraction round.', 'A coefficient for a risky inflow is not above 1.'),
        err(sure / ((p * hi) / 100), 'Left the poorer result out of the average.', `${rupees(lo)} still comes in that case.`),
      ], 3),
    };
  },
  check(q) {
    const [hi = NaN, lo = NaN, sure = NaN] = amounts(q);
    const p = at(percents(q), 0) / 100;
    return sure / (lo + p * (hi - lo));
  },
});

const oneFlow = figureTemplate({
  id: 'V07.one-late-flow-in-money-of-today',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const [rf, gap, n] = [rng.int(5, 8), rng.int(5, 9), rng.int(3, 6)];
    const k = rf + gap;
    const [x, a] = [rng.int(4, 40) * LAKH, rng.int(12, 18) / 20];
    const [fr, fk] = [f3(rf, n), f3(k, n)];
    const answer = tidy(x * a * fr);
    if (!whole(answer)) return null;
    return {
      text: `${v.firm} expects ${rupees(x)} from ${v.plan} at the end of year ${n}. Its board sets the certainty equivalent coefficient for this year at ${c2(a)}. The risk-free rate is ${rf}% and the firm’s risk-adjusted rate for such plans is ${k}%. The factors for year ${n} are ${f(fr)} at ${rf}% and ${f(fk)} at ${k}%. What is this flow worth today by the **certainty equivalent** method?`,
      hints: ['The coefficient takes care of the risk. What is left for the rate to do?'],
      working: [
        { title: 'Sure flow', text: `${rupees(x)} × ${c2(a)} = ${rupees(tidy(x * a))}` },
        { title: 'Today', text: `${rupees(tidy(x * a))} × ${f(fr)} = ${rupees(answer)}` },
      ],
      explanation: `It is worth ${rupees(answer)}. After the cut the flow counts as sure, so only the risk-free rate is left for the waiting.`,
      answer,
      errors: keyed(rng, [
        err(tidy(x * a * fk), 'Cut the flow and used the risk-adjusted rate as well.', 'The risk is then counted twice.'),
        err(tidy(x * fk), 'Used the other method.', 'The full flow at the risk-adjusted rate is the method that puts risk into the rate.'),
        err(tidy(x * fr), 'Left out the coefficient.', 'The risk-free rate fits only a flow from which the risk has been taken off.'),
        err(tidy(x * a), 'Did not discount.', `The money comes after ${n} years.`),
        err(tidy(x * a * f3(rf, 1)), 'Used the factor of one year.', `The flow comes at the end of year ${n}.`),
      ], 3),
    };
  },
  check(q) {
    const x = at(amounts(q), 0);
    return x * grab(q, /this year at ([\d.]+\d)\./) * grab(q, /are ([\d.]+\d) at/);
  },
});

const flowsTable = (flows: readonly number[], cs: readonly number[], rf: number, k: number) =>
  table(['Year', 'Expected flow', 'Coefficient', `Factor at ${rf}%`, `Factor at ${k}%`], flows.map((x, i) => [String(i + 1), rupees(x), c2(at(cs, i)), f(f3(rf, i + 1)), f(f3(k, i + 1))]));
/** Columns of that table, as numbers. */
const readFlows = (q: McqQuestion, t = 0) => {
  const rows = rowsOf(q, t);
  const col = (j: number) => rows.map((r) => readNumber(r[j]));
  return { flows: col(1), cs: col(2), fr: col(3), fk: col(4) };
};
const dot = (...cols: (readonly number[])[]): number => sum(at(cols, 0).map((_, i) => cols.reduce((p, c) => p * at(c, i), 1)));

const sureThree = signedTemplate({
  id: 'V07.npv-from-sure-flows',
  conceptId: 'c2',
  difficulty: 'medium',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 8);
    const k = rf + rng.int(5, 9);
    const flows = [0, 0, 0].map(() => rng.int(8, 30) * LAKH);
    const cs = falling(rng, 3);
    const [fr, fk] = [[1, 2, 3].map((t) => f3(rf, t)), [1, 2, 3].map((t) => f3(k, t))];
    const pv = dot(flows, cs, fr);
    const outlay = Math.round((pv * rng.int(80, 116)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv - outlay);
    if (!whole(answer) || Math.abs(answer) < 40000 || new Set(flows).size < 3) return null;
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. The table shows what the firm expects, and the certainty equivalent coefficients of its board. The risk-free rate is ${rf}% and the firm’s average cost of capital is ${k}%. What is the NPV by the certainty equivalent method?`,
      tables: [flowsTable(flows, cs, rf, k)],
      conventions: [ENDS],
      hints: ['Which of the two factor columns goes with sure flows?', 'Multiply across each row, add up, then take off the outlay.'],
      working: [
        { title: 'Sure flows', text: flows.map((x, i) => `Year ${i + 1}: ${rupees(x)} × ${c2(at(cs, i))} = ${rupees(tidy(x * at(cs, i)))}`).join('. ') },
        { title: 'Today', text: `${sumText(flows.map((x, i) => x * at(cs, i)), fr, f)} = ${rupees(tidy(pv))}` },
        { title: 'NPV', text: `${rupees(tidy(pv))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: answer > 0 ? `The NPV is ${signed(answer)}. Even after the cut for risk the plan covers its outlay and the risk-free rate, so it is accepted.` : `The NPV is ${signed(answer)}. Once the risk is taken off the flows, they do not repay the outlay with the risk-free rate, so the plan is rejected.`,
      answer,
      errors: keyed(rng, [
        err(tidy(dot(flows, cs, fk) - outlay), 'Discounted the sure flows at the average cost of capital.', `The ${k}% already holds a premium for risk, so the risk is counted twice.`),
        err(tidy(dot(flows, fr) - outlay), 'Left out the coefficients.', 'Risky flows may not be discounted at a risk-free rate.'),
        err(tidy(dot(flows, fk) - outlay), 'Discounted the full flows at the average cost of capital.', 'This puts the risk into the rate. The question asks for the other method.'),
        err(tidy(at(cs, 0) * dot(flows, fr) - outlay), 'Used the coefficient of year 1 for every year.', 'Each year has its own coefficient.'),
        err(tidy(at(fr, 2) * dot(flows, cs) - outlay), 'Used the factor of the last year for all flows.', 'Each year has its own factor.'),
      ], 3),
    };
  }, 60),
  check(q) {
    const t = readFlows(q);
    return dot(t.flows, t.cs, t.fr) - at(amounts(q), 0);
  },
});

const twoPlans = computedTextTemplate({
  id: 'V07.which-plan-and-which-is-riskier',
  conceptId: 'c2',
  difficulty: 'medium',
  build: patiently((rng) => {
    const [a, b] = pickTwo(rng);
    const rf = rng.int(5, 8);
    const fr = [1, 2, 3].map((t) => f3(rf, t));
    const safe = falling(rng, 3);
    const risky = safe.map((c) => tidy(c - rng.int(1, 3) / 20));
    const flows = [0, 1].map(() => [0, 0, 0].map(() => rng.int(8, 26) * LAKH));
    const riskyFirst = rng.bool();
    const cs = riskyFirst ? [risky, safe] : [safe, risky];
    const pvs = flows.map((x, i) => dot(x, at(cs, i), fr));
    const outlay = Math.round((Math.min(...pvs) * rng.int(82, 98)) / 100 / LAKH) * LAKH;
    const npv = pvs.map((p) => tidy(p - outlay)) as [number, number];
    if (!whole(...npv) || Math.min(...npv) < 30000 || Math.max(...npv) > 0.4 * outlay || Math.abs(npv[0] - npv[1]) < 50000) return null;
    const best = npv[0] > npv[1] ? 0 : 1;
    const riskier = riskyFirst ? 0 : 1;
    const names = ['Plan A', 'Plan B'];
    const say = (i: number, r: number) => (r === i ? `Choose ${at(names, i)}; it would also get the higher rate` : `Choose ${at(names, i)}; ${at(names, r)} would get the higher rate`);
    const raw = flows.map((x) => dot(x, fr)) as [number, number];
    const misled = (raw[0] > raw[1] ? 0 : 1) !== best;
    const chooseWhy = `By certainty equivalents, Plan A has ${signed(npv[0])} and Plan B ${signed(npv[1])}.`;
    const rateWhy = `The board cuts the flows of ${at(names, riskier)} more in every year, so it sees more risk there.`;
    return {
      text: `${pickGroup(rng)} has money for one of two plans. Each needs ${rupees(outlay)} now. Plan A is ${a.plan}, Plan B is ${b.plan}. The table shows the expected flows, the coefficients of the board and the factors at the risk-free rate of ${rf}%. Which plan should be chosen by certainty equivalents? And if the firm used risk-adjusted rates instead, which plan would get the higher rate?`,
      tables: [table(['Year', 'Flow of A', 'Coefficient of A', 'Flow of B', 'Coefficient of B', `Factor at ${rf}%`], [0, 1, 2].map((i) => [String(i + 1), rupees(at(at(flows, 0), i)), c2(at(at(cs, 0), i)), rupees(at(at(flows, 1), i)), c2(at(at(cs, 1), i)), f(at(fr, i))]))],
      conventions: [ENDS],
      hints: ['Work out both NPVs from the sure flows.', 'A low coefficient is the sign of a high risk.'],
      working: [
        { title: 'Plan A', text: `${sumText(at(flows, 0).map((x, i) => x * at(at(cs, 0), i)), fr, f)} − ${rupees(outlay)} = ${signed(npv[0])}` },
        { title: 'Plan B', text: `${sumText(at(flows, 1).map((x, i) => x * at(at(cs, 1), i)), fr, f)} − ${rupees(outlay)} = ${signed(npv[1])}` },
        { title: 'Risk', text: rateWhy },
      ],
      explanation: `${chooseWhy} ${rateWhy} ${best === riskier ? 'The riskier plan can still be the better one: its flows are large enough to pay for the risk.' : 'Here the better plan is also the safer one.'}`,
      correct: say(best, riskier),
      errors: [
        err(say(1 - best, riskier), misled ? 'Compared the plans without the coefficients.' : 'Chose the plan with the lower NPV.', chooseWhy, true),
        err(say(best, 1 - riskier), 'Gave the higher rate to the plan with the higher coefficients.', rateWhy),
        err(say(1 - best, 1 - riskier), 'Went wrong on both points.', `${chooseWhy} ${rateWhy}`),
      ],
    };
  }, 80),
  check(q) {
    const rows = rowsOf(q).map((r) => r.map(readNumber));
    const pv = (j: number) => sum(rows.map((r) => at(r, j) * at(r, j + 1) * at(r, 5)));
    const best = pv(1) > pv(3) ? 'Plan A' : 'Plan B';
    const riskier = at(at(rows, 0), 2) < at(at(rows, 0), 4) ? 'Plan A' : 'Plan B';
    return best === riskier ? `Choose ${best}; it would also get the higher rate` : `Choose ${best}; ${riskier} would get the higher rate`;
  },
});

const lastCoefficient = figureTemplate({
  id: 'V07.coefficient-at-which-npv-is-nil',
  conceptId: 'c2',
  difficulty: 'complex',
  format: INDEX,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 8);
    const flows = [rng.int(8, 20), rng.int(8, 20), rng.int(14, 34)].map((x) => x * LAKH);
    const cs = falling(rng, 2);
    const fr = [1, 2, 3].map((t) => f3(rf, t));
    const early = tidy(at(flows, 0) * at(cs, 0) * at(fr, 0) + at(flows, 1) * at(cs, 1) * at(fr, 1));
    const last = tidy(at(flows, 2) * at(fr, 2));
    const outlay = Math.round((early + last * (rng.int(45, 80) / 100)) / LAKH) * LAKH;
    const answer = lastCoefficientAtNil(rf, outlay, flows, cs, 3);
    if (answer < 0.35 || answer > at(cs, 1) - 0.03 || Math.abs((answer * 100) % 1 - 0.5) < 0.05) return null;
    const rawEarly = at(flows, 0) * at(fr, 0) + at(flows, 1) * at(fr, 1);
    return {
      text: `${v.plan.charAt(0).toUpperCase()}${v.plan.slice(1)} would cost ${v.firm} ${rupees(outlay)}. The board has agreed on coefficients for years 1 and 2, but not yet for year 3. At which coefficient for year 3 is the NPV by certainty equivalents just nil?`,
      tables: [table(['Year', 'Expected flow', 'Coefficient', `Factor at the risk-free rate of ${rf}%`], flows.map((x, i) => [String(i + 1), rupees(x), i < 2 ? c2(at(cs, i)) : 'to be found', f(at(fr, i))]))],
      conventions: [ENDS, 'Give the coefficient to two decimal places.'],
      hints: ['How much of the outlay is still open after the sure flows of years 1 and 2?', 'Which part of the present value of year 3 covers it?'],
      working: [
        { title: 'Years 1 and 2', text: `${sumText([at(flows, 0) * at(cs, 0), at(flows, 1) * at(cs, 1)], fr, f)} = ${rupees(early)}` },
        { title: 'Still open', text: `${rupees(outlay)} − ${rupees(early)} = ${rupees(tidy(outlay - early))}` },
        { title: 'Year 3 before any cut', text: `${rupees(at(flows, 2))} × ${f(at(fr, 2))} = ${rupees(last)}` },
        { title: 'Coefficient', text: `${rupees(tidy(outlay - early))} ÷ ${rupees(last)} = ${c2(answer)}` },
      ],
      explanation: `At about ${c2(answer)} the plan just covers its outlay. If the board trusts the flow of year 3 more than this, the plan is accepted.`,
      answer,
      errors: keyed(rng, [
        err((outlay - rawEarly) / last, 'Took the flows of years 1 and 2 without their coefficients.', 'These flows are risky as well and are cut first.'),
        err((outlay - early) / at(flows, 2), 'Did not discount the flow of year 3.', `Its factor is ${f(at(fr, 2))}.`),
        err((outlay - at(flows, 0) * at(cs, 0) - at(flows, 1) * at(cs, 1)) / at(flows, 2), 'Did not discount at all.', 'The outlay is paid now, the flows come later.'),
        err(outlay / (early + last), 'Looked for one cut on the whole present value.', 'Only the coefficient of year 3 is open.'),
        err(1 - (outlay - early) / last, 'Gave the part that may be lost.', 'The coefficient is the part that must be left.'),
      ].filter((e) => e.value > 0 && e.value < 1.3), 3),
    };
  }, 80),
  check(q) {
    const rows = rowsOf(q);
    const [x, y, z] = rows.map((r) => readNumber(r[1])) as [number, number, number];
    const [a, b] = rows.map((r) => readNumber(r[2])) as [number, number];
    const [p, s, t] = rows.map((r) => readNumber(r[3])) as [number, number, number];
    return (at(amounts(q), 0) - x * a * p - y * b * s) / (z * t);
  },
});

const twice = figureTemplate({
  id: 'V07.npv-lost-by-counting-risk-twice',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 8);
    const k = rf + rng.int(7, 11);
    const flows = [0, 0, 0].map(() => rng.int(8, 30) * LAKH);
    const cs = falling(rng, 3, 19);
    const [fr, fk] = [[1, 2, 3].map((t) => f3(rf, t)), [1, 2, 3].map((t) => f3(k, t))];
    const [right, double, plain, full] = [dot(flows, cs, fr), dot(flows, cs, fk), dot(flows, fk), dot(flows, fr)];
    const outlay = Math.round((right * rng.int(80, 95)) / 100 / LAKH) * LAKH;
    const answer = tidy(right - double);
    if (!whole(answer, right, double)) return null;
    const turns = double < outlay;
    return {
      text: `A trainee at ${v.firm} works out the NPV of ${v.plan}. The outlay is ${rupees(outlay)}. The trainee multiplies each expected flow by the board’s certainty equivalent coefficient, and then discounts at ${k}%, the firm’s risk-adjusted rate. The risk-free rate is ${rf}%. By how much is the NPV too low, compared with the certainty equivalent method done properly?`,
      tables: [flowsTable(flows, cs, rf, k)],
      conventions: [ENDS],
      hints: ['Which part of the trainee’s sum is right, and which factor should follow it?', 'The outlay is the same in both sums.'],
      working: [
        { title: 'Done properly', text: `${sumText(flows.map((x, i) => x * at(cs, i)), fr, f)} = ${rupees(tidy(right))}` },
        { title: 'As the trainee did it', text: `${sumText(flows.map((x, i) => x * at(cs, i)), fk, f)} = ${rupees(tidy(double))}` },
        { title: 'Difference', text: `${rupees(tidy(right))} − ${rupees(tidy(double))} = ${rupees(answer)}` },
      ],
      explanation: `The NPV is ${rupees(answer)} too low. The proper figure is ${signed(right - outlay)}, the trainee has ${signed(double - outlay)}.${turns ? ' A sound plan would be turned down.' : ''} Risk belongs in the flows or in the rate, never in both.`,
      answer,
      errors: keyed(rng, [
        err(tidy(plain - double), 'Compared with the full flows at the risk-adjusted rate.', 'That is the other method. The question asks for certainty equivalents.'),
        err(tidy(at(cs, 2) * (full - plain)), 'Cut every flow by the coefficient of year 3.', 'Each year has its own coefficient.'),
        err(tidy(full - plain), 'Left the coefficients out of both sums.', 'The trainee was right to cut the flows. Only the rate is wrong.'),
        err(tidy(full - right), 'Measured the effect of the coefficients.', 'They belong in the sum. The rate is what has to change.'),
        err(tidy(full - double), 'Compared with flows that are not adjusted at all.', 'One adjustment for risk is needed, and the trainee made two.'),
        err(tidy(Math.abs(right - outlay)), 'Gave the proper NPV itself.', 'The question asks for the gap between the two figures.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check(q) {
    const t = readFlows(q);
    return dot(t.flows, t.cs, t.fr) - dot(t.flows, t.cs, t.fk);
  },
});

export const sureTemplates: Template[] = [swap, oneFlow, sureThree, twoPlans, lastCoefficient, twice].map((t) => twoMarks(t));
