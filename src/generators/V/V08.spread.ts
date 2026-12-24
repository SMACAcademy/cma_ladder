/** V08 figure templates on the mean and the spread: expected NPV (c1), independent years (c2), linked years (c3), paths and mixed flows (c4), risk for each rupee (c5). */
import { table } from '@/content/rich';
import { deviationOf, expectedOf, joinParts, spreadIndependent, spreadLinked, spreadOfPair } from '@/engine/investment/npvSpread';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, percents, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { LAKH, NEAREST, at, cell, dec, f3, keyed, patiently, pickVenture, rowsOf, signed, signedTemplate, squares, tidy, towards, twoMarks, whole } from './V08.shared';

const f = (x: number) => dec(x, 3);
const p2 = (x: number) => String(tidy(x));
const ENDS = 'Each flow comes at the end of its year. The outlay is paid now and is certain.';
const TEN = LAKH / 10;

// ---------------------------------------------------------------- c1

const twoOpenYears = signedTemplate({
  id: 'V08.expected-npv-of-two-open-years',
  conceptId: 'c1',
  difficulty: 'easy',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [rf, k] = [rng.int(5, 8), rng.int(12, 16)];
    const years = [1, 2].map(() => {
      const [lo, p] = [rng.int(4, 14), rng.pick([0.2, 0.3, 0.4, 0.6, 0.7])];
      return { lo: lo * LAKH, hi: (lo + 5 * rng.int(1, 4)) * LAKH, p };
    });
    const means = years.map((y) => tidy(y.p * y.hi + (1 - y.p) * y.lo));
    const [f1, f2] = [f3(rf, 1), f3(rf, 2)];
    const pv = at(means, 0) * f1 + at(means, 1) * f2;
    const outlay = Math.round((pv * rng.int(84, 112)) / 100 / LAKH) * LAKH;
    const npv = tidy(pv - outlay);
    if (!whole(npv) || Math.abs(npv) < 20000) return null;
    const plain = years.map((y) => (y.hi + y.lo) / 2);
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. It will run for two years. The table shows the flow of a good and of a poor year. The risk-free rate is ${rf}%, and the firm’s average cost of capital is ${k}%. The firm will measure the risk separately, by the standard deviation of the NPV. What is the **expected NPV** for this method?`,
      tables: [table(['Year', 'Good year', 'Chance of a good year', 'Poor year', `Factor at ${rf}%`, `Factor at ${k}%`], years.map((y, i) => [String(i + 1), rupees(y.hi), p2(y.p), rupees(y.lo), f(f3(rf, i + 1)), f(f3(k, i + 1))]))],
      conventions: [ENDS, 'If a year is not good, it is poor.'],
      hints: ['Average the flow of each year first.', 'If the spread is measured apart, which rate is left for the waiting?'],
      working: [
        { title: 'Expected flows', text: years.map((y, i) => `Year ${i + 1}: ${p2(y.p)} × ${rupees(y.hi)} + ${p2(1 - y.p)} × ${rupees(y.lo)} = ${rupees(at(means, i))}`).join('. ') },
        { title: 'NPV', text: `${rupees(at(means, 0))} × ${f(f1)} + ${rupees(at(means, 1))} × ${f(f2)} − ${rupees(outlay)} = ${signed(npv)}` },
      ],
      explanation: `The expected NPV is ${signed(npv)}. The risk will show in the standard deviation. A premium in the rate would count it a second time.`,
      answer: npv,
      errors: keyed(rng, [
        err(tidy(at(means, 0) * f3(k, 1) + at(means, 1) * f3(k, 2) - outlay), 'Discounted at the average cost of capital.', 'It holds a premium for risk. Here the risk is measured by the spread.'),
        err(tidy(at(plain, 0) * f1 + at(plain, 1) * f2 - outlay), 'Took plain averages of good and poor.', 'The two results are not equally likely.'),
        err(tidy(sum(means) - outlay), 'Did not discount at all.', 'The flows come after one and two years of waiting.'),
      ], 2),
    };
  }, 60),
  check: (q) => rowsOf(q).reduce((a, r) => a + (readNumber(r[1]) * readNumber(r[2]) + readNumber(r[3]) * (1 - readNumber(r[2]))) * readNumber(r[4]), 0) - at(amounts(q), 0),
});

// ---------------------------------------------------------------- c2, c3

const spreadTable = (rf: number, ds: readonly number[]) => table(['Year', 'Standard deviation of the flow', `Factor at ${rf}%`], ds.map((d, i) => [String(i + 1), rupees(d), f(f3(rf, i + 1))]));
const readSpread = (q: Parameters<typeof rowsOf>[0]) => rowsOf(q).map((r) => readNumber(r[1]) * readNumber(r[2]));

const linkedYears = figureTemplate({
  id: 'V08.spread-when-years-move-together',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 9);
    const n = rng.pick([2, 3]);
    const ds = Array.from({ length: n }, () => rng.int(5, 40) * TEN);
    const fs = ds.map((_, i) => f3(rf, i + 1));
    const answer = tidy(spreadLinked(ds, fs));
    if (!whole(answer) || new Set(ds).size < n) return null;
    return {
      text: `In the plan of ${v.firm} for ${v.plan}, the yearly flows move together fully: if one year is better than expected, all years are, by the same number of standard deviations. What is the standard deviation of the NPV?`,
      tables: [spreadTable(rf, ds)],
      conventions: [`The method uses the risk-free rate, ${rf}%. The outlay is certain.`, NEAREST],
      hints: ['With a correlation of 1, no year makes up for another.'],
      working: [
        { title: 'Each year in money of today', text: ds.map((d, i) => `${rupees(d)} × ${f(at(fs, i))} = ${rupees(tidy(d * at(fs, i)))}`).join('; ') },
        { title: 'Together', text: `${ds.map((d, i) => rupees(tidy(d * at(fs, i)))).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The standard deviation is ${rupees(answer)}. With a full link the yearly spreads add up. This is the greatest risk that these years can have together.`,
      answer,
      errors: keyed(rng, [
        err(Math.round(spreadIndependent(ds, fs)), 'Took the root of the sum of squares.', 'This is right only if the years do not influence each other.'),
        err(sum(ds), 'Added the yearly figures without discounting.', 'The spread of a later year has to be brought to today like the flow itself.'),
        err(Math.round(spreadIndependent(ds, ds.map(() => 1))), 'Took the root of the squares and did not discount.', 'The years are fully linked, and each belongs to its own date.'),
        err(Math.round(answer / n), 'Gave the average of the years.', 'The deviations of all years hit the same NPV, so they add up.'),
      ], 1),
    };
  }, 30),
  check: (q) => sum(readSpread(q)),
});

const openYears = figureTemplate({
  id: 'V08.spread-with-independent-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 9);
    const ds = [0, 1, 2].map(() => rng.int(8, 45) * TEN);
    const fs = ds.map((_, i) => f3(rf, i + 1));
    const xs = ds.map((d, i) => tidy(d * at(fs, i)));
    const raw = spreadIndependent(ds, fs);
    const answer = Math.round(raw);
    if (!whole(...xs) || new Set(ds).size < 3) return null;
    return {
      text: `${v.firm} plans ${v.plan}. The flow of one year tells nothing about that of the next: the years are independent. What is the standard deviation of the NPV?`,
      tables: [spreadTable(rf, ds)],
      conventions: [`The method uses the risk-free rate, ${rf}%. The outlay is certain.`, NEAREST],
      hints: ['Bring each spread to today. Then add squares, not the figures themselves.'],
      working: [
        { title: 'Each year in money of today', text: ds.map((d, i) => `${rupees(d)} × ${f(at(fs, i))} = ${rupees(at(xs, i))}`).join('; ') },
        { title: 'Root of the sum of squares', text: `${squares(xs)} = ${rupees(answer)}` },
      ],
      explanation: `The standard deviation is ${rupees(answer)}. It is less than the plain sum of ${rupees(sum(xs))}, because a poor year can be made up by a good one.`,
      answer,
      errors: keyed(rng, [
        err(sum(xs), 'Added the yearly spreads.', 'This is right only if all years move together fully.'),
        err(Math.round(spreadIndependent(ds, ds.map(() => 1))), 'Did not discount the yearly spreads.', 'They belong to later dates, like the flows.'),
        err(Math.round(raw / Math.sqrt(3)), 'Divided by the number of years under the root.', 'The variances are added for a sum of flows. No average is taken.'),
        err(Math.round(Math.sqrt(sum(ds.map((d, i) => d * d * at(fs, i))))), 'Discounted the squares only once.', 'A squared rupee needs the squared factor.'),
      ], 2),
    };
  }, 30),
  check: (q) => Math.round(Math.sqrt(sum(readSpread(q).map((x) => x * x)))),
});

const ROOTS: Record<string, number> = { '0.1': 0.3, '0.2': 0.4, '0.5': 0.5, '0.8': 0.4, '0.9': 0.3 };

const goodAndPoor = figureTemplate({
  id: 'V08.spread-from-good-and-poor-years',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 9);
    const years = [0, 1].map(() => {
      const [p, lo] = [rng.pick([0.1, 0.2, 0.5, 0.8, 0.9]), rng.int(4, 14)];
      return { p, lo: lo * LAKH, hi: (lo + rng.int(3, 14)) * LAKH };
    });
    if (at(years, 0).p === at(years, 1).p) return null;
    const fs = [f3(rf, 1), f3(rf, 2)];
    const gaps = years.map((y) => y.hi - y.lo);
    const roots = years.map((y) => ROOTS[p2(y.p)] as number);
    const ds = gaps.map((g, i) => tidy(g * at(roots, i)));
    const xs = ds.map((d, i) => tidy(d * at(fs, i)));
    const raw = deviationOf([1, 0].flatMap((a) => [1, 0].map((b) => {
      const [one, two] = [at(years, 0), at(years, 1)];
      return { p: (a ? one.p : 1 - one.p) * (b ? two.p : 1 - two.p), x: (a ? one.hi : one.lo) * at(fs, 0) + (b ? two.hi : two.lo) * at(fs, 1) };
    })));
    const answer = Math.round(raw);
    if (!whole(...xs) || at(ds, 0) === at(ds, 1)) return null;
    return {
      text: `${v.firm} plans ${v.plan}, which will run for two years. The table shows what a good and a poor year would bring. The two years are independent. What is the standard deviation of the NPV?`,
      tables: [table(['Year', 'Good year', 'Chance of a good year', 'Poor year', `Factor at ${rf}%`], years.map((y, i) => [String(i + 1), rupees(y.hi), p2(y.p), rupees(y.lo), f(at(fs, i))]))],
      conventions: [`The method uses the risk-free rate, ${rf}%. The outlay is certain. If a year is not good, it is poor.`, NEAREST],
      hints: ['Find the standard deviation of each year first: square the distances from its average and weigh them with the chances.', 'Then bring each one to today before you square and add.'],
      working: [
        { title: 'Standard deviation of each year', text: years.map((y, i) => `Year ${i + 1}: gap ${rupees(at(gaps, i))} × √(${p2(y.p)} × ${p2(1 - y.p)}) = ${rupees(at(ds, i))}`).join('; ') },
        { title: 'In money of today', text: ds.map((d, i) => `${rupees(d)} × ${f(at(fs, i))} = ${rupees(at(xs, i))}`).join('; ') },
        { title: 'Root of the sum of squares', text: `${squares(xs)} = ${rupees(answer)}` },
      ],
      explanation: `The standard deviation is ${rupees(answer)}. With two results, the standard deviation of a year is the gap between them × √(chance of good × chance of poor).`,
      answer,
      errors: keyed(rng, [
        err(Math.round(spreadIndependent(gaps.map((g) => g / 2), fs)), 'Took half the gap as the standard deviation of each year.', 'Half the gap fits equal chances of good and poor only.'),
        err(sum(xs), 'Added the discounted figures of the two years.', 'This is right only if the years move together fully.'),
        err(Math.round(spreadIndependent(ds, [1, 1])), 'Did not discount the yearly figures.', 'They belong to later dates, like the flows.'),
        err(Math.round(spreadIndependent(gaps.map((g, i) => g * at(roots, i) ** 2), fs)), 'Weighed the gap with both chances and took no root.', 'The chances weigh the squared distances, so the root has to be taken over them as well.'),
      ], 2),
    };
  }, 60),
  check: (q) => Math.round(Math.sqrt(sum(rowsOf(q).map((r) => {
    const [hi, p, lo, factor] = [1, 2, 3, 4].map((c) => readNumber(r[c])) as [number, number, number, number];
    const mean = p * hi + (1 - p) * lo;
    return (p * (hi - mean) ** 2 + (1 - p) * (lo - mean) ** 2) * factor ** 2;
  })))),
});

const givenLink = figureTemplate({
  id: 'V08.spread-with-a-given-correlation',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 9);
    const r = rng.pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.8, -0.3, -0.4, -0.5]);
    const ds = [rng.int(10, 45) * TEN, rng.int(10, 45) * TEN];
    const fs = [f3(rf, 1), f3(rf, 2)];
    const [a, b] = [tidy(at(ds, 0) * at(fs, 0)), tidy(at(ds, 1) * at(fs, 1))];
    if (!whole(a, b) || a === b) return null;
    const answer = Math.round(spreadOfPair(a, b, r));
    const show = `${r < 0 ? '−' : ''}${dec(Math.abs(r), 1)}`;
    return {
      text: `The two yearly flows of ${v.plan}, planned by ${v.firm}, have a correlation of ${show}. What is the standard deviation of the NPV?`,
      tables: [spreadTable(rf, ds)],
      conventions: [`The method uses the risk-free rate, ${rf}%. The outlay is certain.`, NEAREST],
      hints: ['The same formula as for a portfolio of two shares: two squares and a product term.', 'First bring both spreads to today.'],
      working: [
        { title: 'In money of today', text: `Year 1: ${rupees(a)}. Year 2: ${rupees(b)}` },
        { title: 'Variance', text: `${rupees(a)}² + ${rupees(b)}² ${r < 0 ? '−' : '+'} 2 × ${dec(Math.abs(r), 1)} × ${rupees(a)} × ${rupees(b)}` },
        { title: 'Standard deviation', text: `Root of this sum = ${rupees(answer)}` },
      ],
      explanation: `The standard deviation is ${rupees(answer)}. ${r > 0 ? `It lies between ${rupees(Math.round(Math.hypot(a, b)))} for independent years and ${rupees(a + b)} for years that move together fully.` : `It lies below the ${rupees(Math.round(Math.hypot(a, b)))} of independent years: a poor year tends to be followed by a good one.`}`,
      answer,
      errors: keyed(rng, [
        err(Math.round(Math.sqrt(a * a + b * b + r * a * b)), 'Left out the 2 in the product term.', 'The link counts twice, once for each year with the other.'),
        err(Math.round(Math.hypot(a, b)), 'Left out the correlation.', `This fits independent years. Here the correlation is ${show}.`),
        err(Math.round(spreadOfPair(at(ds, 0), at(ds, 1), r)), 'Did not discount the yearly spreads.', 'They belong to later dates, like the flows.'),
        err(Math.round(spreadOfPair(a, b, -r)), 'Used the wrong sign for the correlation.', r > 0 ? 'Years that move together raise the risk.' : 'Years that move against each other lower the risk.'),
        err(a + b, 'Added the two spreads.', 'This is right only for a correlation of 1.'),
      ], 3),
    };
  }, 30),
  check(q) {
    const [a = NaN, b = NaN] = readSpread(q);
    const m = /correlation of (−?)(\d\.\d)/.exec(q.prompt.text);
    return Math.round(Math.sqrt(a ** 2 + b ** 2 + (m?.[1] ? -2 : 2) * Number(m?.[2]) * a * b));
  },
});

// ---------------------------------------------------------------- c4

const weakSecond = figureTemplate({
  id: 'V08.chance-of-a-weak-second-year',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [p, s, w] = [rng.pick([20, 30, 40, 60, 70]), rng.pick([10, 15, 20, 25]), rng.pick([50, 60, 70, 75, 80])];
    const answer = tidy((p * w + (100 - p) * s) / 100);
    return {
      text: `For ${v.plan}, ${v.firm} expects a weak first year with a chance of ${p}%. After a weak first year, the second one will be weak with a chance of ${w}%. After a good first year, this chance is only ${s}%. Seen from today, how likely is a **weak second year**?`,
      conventions: ['Give the chance in per cent, to two decimal places.'],
      hints: ['A weak second year can be reached in two ways.'],
      working: [
        { title: 'After a weak year 1', text: `${p}% × ${w}% = ${dec((p * w) / 100, 2)}%` },
        { title: 'After a good year 1', text: `${100 - p}% × ${s}% = ${dec(((100 - p) * s) / 100, 2)}%` },
        { title: 'Together', text: `${dec((p * w) / 100, 2)}% + ${dec(((100 - p) * s) / 100, 2)}% = ${dec(answer, 2)}%` },
      ],
      explanation: `The chance is ${dec(answer, 2)}%. The ${w}% and ${s}% are conditional: each holds only after its own first year. Multiplied with the chance of that year, they become joint chances, and these can be added.`,
      answer,
      errors: keyed(rng, [
        err((p * w) / 100, 'Counted only the path with two weak years.', 'The second year can be weak after a good first one as well.'),
        err((w + s) / 2, 'Took a plain average of the two conditional chances.', `A weak and a good first year are not equally likely: ${p}% and ${100 - p}%.`),
        err(((100 - p) * w + p * s) / 100, 'Exchanged the two conditional chances.', `The ${w}% belongs to the weak first year.`),
        err(((100 - p) * s) / 100, 'Counted only the path that begins with a good year.', 'Two weak years in a row belong to the answer as well.'),
      ], 2),
    };
  }, 10),
  check(q) {
    const [p = NaN, w = NaN, s = NaN] = percents(q);
    return (p / 100) * w + (1 - p / 100) * s;
  },
});

const overPaths = signedTemplate({
  id: 'V08.expected-npv-over-the-paths',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 8);
    const p = rng.pick([0.4, 0.6, 0.7]);
    const [q1, q2] = [rng.pick([0.7, 0.8, 0.9]), rng.pick([0.2, 0.3, 0.4])];
    const [hi, lo] = [rng.int(14, 24) * LAKH, rng.int(4, 10) * LAKH];
    const [hh, hl, lh, ll] = [rng.int(20, 30) * LAKH, rng.int(10, 16) * LAKH, rng.int(11, 17) * LAKH, rng.int(2, 7) * LAKH];
    const [f1, f2] = [f3(rf, 1), f3(rf, 2)];
    const two = [tidy(q1 * hh + (1 - q1) * hl), tidy(q2 * lh + (1 - q2) * ll)];
    const pv = (p * hi + (1 - p) * lo) * f1 + (p * at(two, 0) + (1 - p) * at(two, 1)) * f2;
    const outlay = Math.round((pv * rng.int(86, 112)) / 100 / LAKH) * LAKH;
    const npv = tidy(pv - outlay);
    if (!whole(npv, p * at(two, 0) + (1 - p) * at(two, 1)) || Math.abs(npv) < 20000) return null;
    const m2 = tidy(p * at(two, 0) + (1 - p) * at(two, 1));
    const m1 = tidy(p * hi + (1 - p) * lo);
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. Year 1 will be good with a chance of ${p2(p)}. It then brings ${rupees(hi)}, otherwise ${rupees(lo)}. What year 2 brings depends on year 1, as the table shows. The risk-free rate is ${rf}%, with factors of ${f(f1)} for year 1 and ${f(f2)} for year 2. What is the expected NPV?`,
      tables: [table(['After year 1', 'High flow in year 2', 'Its chance', 'Low flow in year 2'], [['Good', rupees(hh), p2(q1), rupees(hl)], ['Poor', rupees(lh), p2(q2), rupees(ll)]])],
      conventions: [ENDS, 'The chance in the table holds after this result of year 1. Otherwise the low flow comes.'],
      hints: ['Average year 2 for each result of year 1. Then average these two averages with the chances of year 1.'],
      working: [
        { title: 'Year 1', text: `${p2(p)} × ${rupees(hi)} + ${p2(1 - p)} × ${rupees(lo)} = ${rupees(m1)}` },
        { title: 'Year 2 after a good year', text: `${p2(q1)} × ${rupees(hh)} + ${p2(1 - q1)} × ${rupees(hl)} = ${rupees(at(two, 0))}` },
        { title: 'Year 2 after a poor year', text: `${p2(q2)} × ${rupees(lh)} + ${p2(1 - q2)} × ${rupees(ll)} = ${rupees(at(two, 1))}` },
        { title: 'Year 2 seen from today', text: `${p2(p)} × ${rupees(at(two, 0))} + ${p2(1 - p)} × ${rupees(at(two, 1))} = ${rupees(m2)}` },
        { title: 'NPV', text: `${rupees(m1)} × ${f(f1)} + ${rupees(m2)} × ${f(f2)} − ${rupees(outlay)} = ${signed(npv)}` },
      ],
      explanation: `The expected NPV is ${signed(npv)}. The link between the years does not disturb the average, if each conditional chance is weighed with the chance of its own first year.`,
      answer: npv,
      errors: keyed(rng, [
        err(tidy(m1 * f1 + ((at(two, 0) + at(two, 1)) / 2) * f2 - outlay), 'Took a plain average of the two averages of year 2.', `A good year 1 has a chance of ${p2(p)}, not one half.`),
        err(tidy(m1 * f1 + at(two, 0) * f2 - outlay), 'Used year 2 after a good year only.', 'A poor first year is possible too.'),
        err(tidy((m1 + m2) * f1 - outlay), 'Discounted year 2 with the factor of year 1.', `The flow of year 2 waits for two years. Its factor is ${f(f2)}.`),
        err(tidy(m1 + m2 - outlay), 'Did not discount.', 'The flows come after one and two years.'),
      ], 2),
    };
  }, 80),
  check(q) {
    const [outlay = NaN, hi = NaN, lo = NaN] = amounts(q);
    const p = Number(/good with a chance of (0\.\d)/.exec(q.prompt.text)?.[1]);
    const fs = /factors of (\d\.\d+) for year 1 and (\d\.\d+)/.exec(q.prompt.text);
    const paths = rowsOf(q).flatMap((r, i) => [[(i === 0 ? p : 1 - p) * readNumber(r[2]), i === 0 ? hi : lo, readNumber(r[1])], [(i === 0 ? p : 1 - p) * (1 - readNumber(r[2])), i === 0 ? hi : lo, readNumber(r[3])]]);
    return paths.reduce((a, [w = NaN, x = NaN, y = NaN]) => a + w * (x * Number(fs?.[1]) + y * Number(fs?.[2])), 0) - outlay;
  },
});

const mixed = figureTemplate({
  id: 'V08.spread-of-mixed-flows',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 9);
    const n = [1, 2, 3];
    const [open, fixed] = [n.map(() => rng.int(6, 30) * TEN), n.map(() => rng.int(4, 18) * TEN)];
    const fs = n.map((t) => f3(rf, t));
    const [a, b] = [spreadIndependent(open, fs), tidy(spreadLinked(fixed, fs))];
    const answer = Math.round(joinParts(a, b));
    if (!whole(b) || new Set(open).size < 3 || Math.min(a, b) < 0.35 * Math.max(a, b)) return null;
    return {
      text: `Each yearly flow of ${v.plan}, planned by ${v.firm}, has two parts. The sales in the open market are **independent** from year to year. The income from one large client moves **together fully** over all years. The two parts do not influence each other. What is the standard deviation of the NPV?`,
      tables: [table(['Year', 'Spread of the open market', 'Spread of the large client', `Factor at ${rf}%`], n.map((t, i) => [String(t), rupees(at(open, i)), rupees(at(fixed, i)), f(at(fs, i))]))],
      conventions: ['“Spread” means the standard deviation of the flow of that year.', `The method uses the risk-free rate, ${rf}%. The outlay is certain.`, NEAREST],
      hints: ['Three steps: root of squares for one part, plain sum for the other. Then join the two.'],
      working: [
        { title: 'Open market, independent years', text: `${squares(open.map((x, i) => x * at(fs, i)))} = ${rupees(Math.round(a))}` },
        { title: 'Large client, linked years', text: `${fixed.map((x, i) => `${rupees(x)} × ${f(at(fs, i))}`).join(' + ')} = ${rupees(b)}` },
        { title: 'Both parts', text: `√(${rupees(Math.round(a))}² + ${rupees(b)}²) = ${rupees(answer)}` },
      ],
      explanation: `The standard deviation is ${rupees(answer)}. The linked part is summed over the years. After that it is one doubt more, and it joins the independent ones by squares.`,
      answer,
      errors: keyed(rng, [
        err(Math.round(a + b), 'Added the spreads of the two parts.', 'The parts do not influence each other, so their squares are added.'),
        err(Math.round(spreadLinked(open, fs) + b), 'Treated both parts as fully linked.', 'The open market starts afresh each year.'),
        err(Math.round(joinParts(a, spreadIndependent(fixed, fs))), 'Treated both parts as independent from year to year.', 'The large client stays strong or weak for all years.'),
        err(Math.round(joinParts(spreadIndependent(open, [1, 1, 1]), sum(fixed))), 'Did not discount the spreads.', 'They belong to later dates, like the flows.'),
      ], 3),
    };
  }, 40),
  check(q) {
    const rows = rowsOf(q).map((r) => r.map((c) => readNumber(c)));
    const variance = sum(rows.map((r) => (at(r, 1) * at(r, 3)) ** 2));
    return Math.round(Math.sqrt(variance + sum(rows.map((r) => at(r, 2) * at(r, 3))) ** 2));
  },
});

const fromPaths = figureTemplate({
  id: 'V08.spread-over-four-paths',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const p = rng.pick([0.3, 0.4, 0.6, 0.7]);
    const [g, b] = [rng.pick([0.6, 0.7, 0.8, 0.9]), rng.pick([0.2, 0.3, 0.4])];
    const xs = [rng.int(14, 28), rng.int(4, 11), rng.int(1, 6), -rng.int(5, 16)].map((x) => x * LAKH);
    const ps = [p * g, p * (1 - g), (1 - p) * b, (1 - p) * (1 - b)].map(tidy);
    const ends = xs.map((x, i) => ({ p: at(ps, i), x }));
    const mean = tidy(expectedOf(ends));
    const answer = Math.round(deviationOf(ends));
    if (!whole(mean) || mean < LAKH) return null;
    const sd = (ws: readonly number[]) => Math.round(deviationOf(xs.map((x, i) => ({ p: at(ws, i), x }))));
    return {
      text: `Year 1 of ${v.plan}, planned by ${v.firm}, will be good with a chance of ${p2(p)}. After a good year 1, year 2 is good with a chance of ${p2(g)}. After a poor year 1, this chance is ${p2(b)}. The table shows the NPV of each of the four paths. What is the standard deviation of the NPV?`,
      tables: [table(['Year 1', 'Year 2', 'NPV of the path'], [['Good', 'Good', signed(at(xs, 0))], ['Good', 'Poor', signed(at(xs, 1))], ['Poor', 'Good', signed(at(xs, 2))], ['Poor', 'Poor', signed(at(xs, 3))]])],
      conventions: ['A year that is not good is poor.', NEAREST],
      hints: ['First the joint chance of each path, then the average, then the squared distances from it.'],
      working: [
        { title: 'Chances of the paths', text: ps.map((x) => p2(x)).join(', ') },
        { title: 'Expected NPV', text: `${ends.map((e) => `${p2(e.p)} × ${signed(e.x)}`).join(' + ')} = ${signed(mean)}` },
        { title: 'Distances from it', text: ends.map((e) => signed(tidy(e.x - mean))).join(', ') },
        { title: 'Standard deviation', text: `Root of the average of the squared distances, weighed with the chances = ${rupees(answer)}` },
      ],
      explanation: `The standard deviation is ${rupees(answer)}, around an expected NPV of ${signed(mean)}. Listing the paths works for every kind of link between the years.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(sd([0.25, 0.25, 0.25, 0.25]), 'Took the four paths as equally likely.', `Their chances are ${ps.map((x) => p2(x)).join(', ')}.`),
        err(Math.round(ends.reduce((a, e) => a + e.p * Math.abs(e.x - mean), 0)), 'Averaged the distances without squaring them.', 'This is the mean deviation. The standard deviation squares first and takes the root at the end.'),
        err(sd([p * g, p * (1 - g), (1 - p) * g, (1 - p) * (1 - g)]), 'Used the chance after a good year for both cases.', `After a poor year 1, the chance of a good year 2 is ${p2(b)}.`),
        err(sd([p * b, p * (1 - b), (1 - p) * g, (1 - p) * (1 - g)]), 'Exchanged the two conditional chances.', `The ${p2(g)} belongs to a good year 1, the ${p2(b)} to a poor one.`),
        err(Math.round(Math.sqrt(sum(ends.map((e) => e.p * e.x * e.x)))), 'Measured the distances from nil.', `They are measured from the expected NPV of ${signed(mean)}.`),
      ]), 3),
    };
  }, 40),
  check(q) {
    const [p = NaN, g = NaN, b = NaN] = [...q.prompt.text.matchAll(/chance (?:of|is) (0\.\d)/g)].map((m) => Number(m[1]));
    const xs = [0, 1, 2, 3].map((i) => cell(q, 0, i, 2));
    const ps = [p * g, p * (1 - g), (1 - p) * b, (1 - p) * (1 - b)];
    const [m, s] = [sum(xs.map((x, i) => x * at(ps, i))), sum(xs.map((x, i) => x * x * at(ps, i)))];
    return Math.round(Math.sqrt(s - m * m));
  },
});

const hiddenPart = figureTemplate({
  id: 'V08.linked-part-behind-a-known-spread',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const rf = rng.int(5, 9);
    const open = [rng.int(8, 30) * TEN, rng.int(8, 30) * TEN];
    const fs = [f3(rf, 1), f3(rf, 2)];
    const a = spreadIndependent(open, fs);
    const total = Math.round((a * rng.int(125, 190)) / 100 / 1000) * 1000;
    const both = Math.sqrt(total ** 2 - a ** 2);
    const yearly = both / sum(fs);
    const answer = Math.round(yearly);
    if (Math.abs((yearly % 1) - 0.5) < 0.05 || at(open, 0) === at(open, 1)) return null;
    return {
      text: `The flows of ${v.plan}, planned by ${v.firm}, have an independent part and a part that moves together fully over both years. The two parts do not influence each other. The standard deviation of the whole NPV is ${rupees(total)}. The standard deviation of the independent part is ${rupees(at(open, 0))} in year 1 and ${rupees(at(open, 1))} in year 2. That of the linked part is **the same in both years**. How large is it in each year?`,
      conventions: [`Factors at the risk-free rate of ${rf}%: ${f(at(fs, 0))} for year 1 and ${f(at(fs, 1))} for year 2. The outlay is certain.`, NEAREST],
      hints: ['Work backwards. The square of the whole is the sum of two squares.', 'What is left is a plain sum over the two years.'],
      working: [
        { title: 'Independent part', text: `${squares(open.map((x, i) => x * at(fs, i)))} = ${rupees(Math.round(a))}` },
        { title: 'Linked part of the NPV', text: `√(${rupees(total)}² − ${rupees(Math.round(a))}²) = ${rupees(Math.round(both))}` },
        { title: 'In each year', text: `${rupees(Math.round(both))} ÷ (${f(at(fs, 0))} + ${f(at(fs, 1))}) = ${rupees(answer)}` },
      ],
      explanation: `The linked part has a standard deviation of ${rupees(answer)} a year. It adds up over the years, so even a small yearly figure can weigh heavily in the NPV.`,
      answer,
      errors: keyed(rng, [
        err(Math.round((total - a) / sum(fs)), 'Subtracted the spreads instead of their squares.', 'Parts that do not influence each other are joined by squares, so they are also taken apart by squares.'),
        err(Math.round(both / Math.hypot(at(fs, 0), at(fs, 1))), 'Treated the linked part as independent from year to year.', 'It moves together fully, so the years add up without squares.'),
        err(Math.round(both), 'Gave the linked part of the whole NPV.', 'The question asks for the figure of one year.'),
        err(Math.round(Math.sqrt(Math.max(0, total ** 2 - sum(open.map((x) => x * x)))) / sum(fs)), 'Did not discount the independent part.', 'Its yearly spreads belong to later dates.'),
      ], 2),
    };
  }, 40),
  check(q) {
    const [total = NaN, a = NaN, b = NaN] = amounts(q);
    const m = /: (0\.\d+) for year 1 and (0\.\d+)/.exec((q.conventions ?? []).join(' '));
    const [f1, f2] = [Number(m?.[1]), Number(m?.[2])];
    return Math.round(Math.sqrt(total ** 2 - (a * f1) ** 2 - (b * f2) ** 2) / (f1 + f2));
  },
});

// ---------------------------------------------------------------- c5

const riskForEachRupee = computedTextTemplate({
  id: 'V08.least-risk-for-each-rupee-of-npv',
  conceptId: 'c5',
  difficulty: 'easy',
  build: towards(['W', 'X', 'Y', 'Z'], (rng, wanted) => {
    const v = pickVenture(rng);
    const names = ['W', 'X', 'Y', 'Z'];
    const ps = names.map((name) => {
      const mean = rng.int(6, 40) * LAKH;
      return { name, mean, sd: Math.round((mean * rng.int(20, 95)) / 100 / TEN) * TEN };
    });
    const by = (g: (p: (typeof ps)[number]) => number) => [...ps].sort((a, b) => g(a) - g(b));
    const cv = (p: (typeof ps)[number]) => p.sd / p.mean;
    const order = by(cv);
    const [best, big, calm, wild] = [at(order, 0), at(by((p) => -p.mean), 0), at(by((p) => p.sd), 0), at(order, 3)];
    if (best.name !== wanted || new Set([best, big, calm, wild].map((p) => p.name)).size < 4 || cv(at(order, 1)) - cv(best) < 0.03 || cv(wild) - cv(at(order, 2)) < 0.03) return null;
    const name = (p: (typeof ps)[number]) => `Project ${p.name}`;
    return {
      text: `${v.firm} compares four projects of very different size. Which one has the **least risk for each rupee** of expected NPV?`,
      tables: [table(['Project', 'Expected NPV', 'Standard deviation of the NPV'], ps.map((p) => [p.name, rupees(p.mean), rupees(p.sd)]))],
      hints: ['Divide the standard deviation by the expected NPV.'],
      working: [{ title: 'Coefficients of variation', text: ps.map((p) => `${p.name}: ${rupees(p.sd)} ÷ ${rupees(p.mean)} = ${dec(cv(p), 2)}`).join('; ') }],
      explanation: `${name(best)} has the lowest coefficient of variation, ${dec(cv(best), 2)}. This does not yet make it the best choice: a larger project with a little more risk for each rupee may add far more money.`,
      correct: name(best),
      errors: [
        err(name(calm), 'Looked at the standard deviation alone.', `Its spread is the smallest in rupees, but for each rupee of NPV it is ${dec(cv(calm), 2)}.`, true),
        err(name(big), 'Looked at the expected NPV alone.', `It has the highest expected NPV. Its coefficient of variation is ${dec(cv(big), 2)}.`),
        err(name(wild), 'Turned the ratio round or took the highest one.', `Its coefficient of variation is the highest, ${dec(cv(wild), 2)}.`),
      ],
    };
  }),
  check(q) {
    const best = rowsOf(q).map((r) => ({ n: r[0], cv: readNumber(r[2]) / readNumber(r[1]) })).reduce((a, b) => (b.cv < a.cv ? b : a));
    return `Project ${best.n}`;
  },
});

export const spreadTemplates: Template[] = [twoOpenYears, linkedYears, weakSecond, riskForEachRupee, openYears, goodAndPoor, overPaths, mixed, givenLink, fromPaths, hiddenPart].map((t) => twoMarks(t as Template));
