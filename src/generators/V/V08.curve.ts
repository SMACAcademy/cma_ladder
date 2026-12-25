/** V08 figure templates on the normal curve (c6) and on a rule of the board (c5): chances of an NPV or index, and the outlay for a wanted safety. */
import { table } from '@/content/rich';
import { spreadIndependent, spreadLinked } from '@/engine/investment/npvSpread';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, percents, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { CURVE, LAKH, areaOf, at, dec, f2, f3, f4, keyed, left, leftTable, mid, middleTable, patiently, pickVenture, rowsOf, squares, tidy, towards, twoMarks, twoPlaces, whole } from './V08.shared';

const pct = (x: number) => tidy(100 * x);
const say = (x: number) => dec(x, 2);

const belowNil = figureTemplate({
  id: 'V08.chance-of-a-negative-npv',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const sd = rng.int(4, 40) * LAKH;
    const z = rng.int(9, 40) / 20;
    const mean = tidy(z * sd);
    const turned = twoPlaces(1 / z);
    if (!whole(mean) || turned === null || Math.abs(z - turned) < 0.1 || turned > 3) return null;
    const answer = pct(0.5 - mid(z));
    return {
      text: `The expected NPV of ${v.plan}, planned by ${v.firm}, is ${rupees(mean)}, with a standard deviation of ${rupees(sd)}. How likely is a **negative NPV**?`,
      tables: [middleTable([z, turned, tidy(z + 0.5)])],
      conventions: [CURVE],
      hints: ['How many standard deviations lie between nil and the mean?', 'The areas of the table begin in the middle. The question asks about the tail.'],
      working: [
        { title: 'Distance from nil', text: `z = (0 − ${rupees(mean)}) ÷ ${rupees(sd)} = −${f2(z)}` },
        { title: 'Area between nil and the mean', text: f4(mid(z)) },
        { title: 'Tail', text: `0.5 − ${f4(mid(z))} = ${f4(tidy(0.5 - mid(z)))}, or ${say(answer)}%` },
      ],
      explanation: `The chance is ${say(answer)}%. A negative NPV need not mean a loss of money. It means that the plan earns less than the discount rate.`,
      answer,
      errors: keyed(rng, [
        err(pct(mid(z)), 'Stopped at the area of the table.', 'It lies between nil and the mean. The tail below nil is what is left of one half.'),
        err(pct(0.5 + mid(z)), 'Gave the chance of a positive NPV.', 'The question asks about the part below nil.'),
        err(pct(0.5 - mid(turned)), 'Turned z round.', 'z is the distance divided by the standard deviation.'),
      ], 2),
    };
  }, 30),
  check(q) {
    const [mean = NaN, sd = NaN] = amounts(q);
    return pct(0.5 - areaOf(q, 0, mean / sd));
  },
});

const indexAbove = figureTemplate({
  id: 'V08.chance-of-an-index-above-a-level',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const outlay = 10 * rng.int(3, 12) * LAKH;
    const index = rng.pick([1.1, 1.15, 1.2, 1.25, 1.3]);
    const need = tidy(outlay * (index - 1));
    const sd = rng.int(8, 40) * LAKH * 0.5;
    const mean = rng.int(6, 60) * LAKH * 0.5;
    const [z, zero] = [(need - mean) / sd, -mean / sd].map((x) => twoPlaces(x));
    if (z === null || zero === null || z === undefined || zero === undefined || !whole(need) || Math.abs(z) < 0.15 || Math.abs(z) > 2 || zero < -3 || Math.abs(z - zero) < 0.1) return null;
    const answer = pct(1 - left(z));
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. The expected NPV is ${rupees(mean)}, with a standard deviation of ${rupees(sd)}. How likely is a profitability index **above ${dec(index, 2)}**?`,
      tables: [leftTable([z, zero, -z])],
      conventions: ['Profitability index = present value of the inflows ÷ outlay. The outlay is certain.', 'Round z to two decimal places.', CURVE],
      hints: ['Which NPV belongs to this index?', 'The areas run from the left end of the curve. The question asks about the right part.'],
      working: [
        { title: 'NPV at this index', text: `(${dec(index, 2)} − 1) × ${rupees(outlay)} = ${rupees(need)}` },
        { title: 'Distance from the mean', text: `z = (${rupees(need)} − ${rupees(mean)}) ÷ ${rupees(sd)} = ${f2(z)}` },
        { title: 'Right part', text: `1 − ${f4(left(z))} = ${f4(tidy(1 - left(z)))}, or ${say(answer)}%` },
      ],
      explanation: `The chance is ${say(answer)}%. An index above ${dec(index, 2)} is the same event as an NPV above ${rupees(need)}.`,
      answer,
      errors: keyed(rng, [
        err(pct(left(z)), 'Gave the chance of an index below the level.', 'The table counts from the left. The question asks for what lies to the right.'),
        err(pct(1 - left(zero)), 'Gave the chance of an index above 1.', `An NPV above nil is not enough. The index of ${dec(index, 2)} needs ${rupees(need)}.`),
        err(pct(left(zero)), 'Gave the chance of a negative NPV.', 'This is the chance of an index below 1.'),
      ], 2),
    };
  }, 80),
  check(q) {
    const [outlay = NaN, mean = NaN, sd = NaN] = amounts(q);
    const index = Number(/above (\d\.\d\d)/.exec(q.prompt.text)?.[1]);
    return pct(1 - areaOf(q, 0, tidy((outlay * (index - 1) - mean) / sd)));
  },
});

const lossFromYears = figureTemplate({
  id: 'V08.chance-of-a-negative-npv-from-yearly-figures',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [rf, linked] = [rng.int(5, 8), rng.pick([true, false])];
    const years = [1, 2, 3];
    const means = years.map(() => rng.int(12, 30) * LAKH);
    const ds = years.map(() => rng.int(8, 40) * 0.25 * LAKH);
    const fs = years.map((t) => f3(rf, t));
    const pv = sum(means.map((m, i) => m * at(fs, i)));
    const outlay = Math.round((pv * rng.int(78, 95)) / 100 / LAKH) * LAKH;
    const npv = tidy(pv - outlay);
    const [s, other] = linked ? [spreadLinked(ds, fs), spreadIndependent(ds, fs)] : [spreadIndependent(ds, fs), spreadLinked(ds, fs)];
    const raw = linked ? sum(ds) : Math.hypot(...ds);
    const [z, zo, zr] = [s, other, raw].map((x) => twoPlaces(npv / x));
    if (!z || !zo || !zr || !whole(npv) || new Set(ds).size < 2 || Math.min(z, zo) < 0.3 || Math.max(z, zo) > 2.6 || new Set([z, zo, zr]).size < 3) return null;
    const answer = pct(0.5 - mid(z));
    const S = Math.round(s);
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. The table shows the yearly flows. ${linked ? 'They move **together fully** over the years.' : 'The years are **independent** of each other.'} How likely is a negative NPV?`,
      tables: [table(['Year', 'Expected flow', 'Standard deviation', `Factor at ${rf}%`], years.map((t, i) => [String(t), rupees(at(means, i)), rupees(at(ds, i)), dec(at(fs, i), 3)])), middleTable([z, zo, zr])],
      conventions: [`The method uses the risk-free rate, ${rf}%. The outlay is paid now and is certain.`, 'Round z to two decimal places.', CURVE],
      hints: ['First the expected NPV, then its standard deviation, then z.', linked ? 'With a full link the yearly spreads are added.' : 'Independent years are joined by squares.'],
      working: [
        { title: 'Expected NPV', text: `${means.map((m, i) => `${rupees(m)} × ${dec(at(fs, i), 3)}`).join(' + ')} − ${rupees(outlay)} = ${rupees(npv)}` },
        { title: 'Standard deviation', text: linked ? `${ds.map((d, i) => `${rupees(d)} × ${dec(at(fs, i), 3)}`).join(' + ')} = ${rupees(S)}` : `${squares(ds.map((d, i) => d * at(fs, i)))} = ${rupees(S)}` },
        { title: 'z', text: `${rupees(npv)} ÷ ${rupees(S)} = ${f2(z)}` },
        { title: 'Tail', text: `0.5 − ${f4(mid(z))} = ${f4(tidy(0.5 - mid(z)))}, or ${say(answer)}%` },
      ],
      explanation: `The chance is ${say(answer)}%. ${linked ? `If the years were independent, it would be only ${say(pct(0.5 - mid(zo)))}%: poor years could then be made up by good ones.` : `If the years moved together fully, it would be ${say(pct(0.5 - mid(zo)))}%. How the years hang together matters as much as the yearly figures.`}`,
      answer,
      errors: keyed(rng, [
        err(pct(0.5 - mid(zo)), linked ? 'Took the years as independent.' : 'Added the yearly spreads.', linked ? 'They move together fully, so the yearly spreads are added.' : 'A plain sum is right only if the years move together fully.'),
        err(pct(0.5 - mid(zr)), 'Did not discount the yearly standard deviations.', 'They belong to later dates, like the flows.'),
        err(pct(mid(z)), 'Stopped at the area of the table.', 'It lies between nil and the mean. The tail below nil is what is left of one half.'),
        err(pct(0.5 + mid(z)), 'Gave the chance of a positive NPV.', 'The question asks about the part below nil.'),
      ], 2),
    };
  }, 80),
  check(q) {
    const rows = rowsOf(q).map((r) => r.map((c) => readNumber(c)));
    const npv = sum(rows.map((r) => at(r, 1) * at(r, 3))) - at(amounts(q), 0);
    const xs = rows.map((r) => at(r, 2) * at(r, 3));
    const s = q.prompt.text.includes('together fully') ? sum(xs) : Math.sqrt(sum(xs.map((x) => x * x)));
    return pct(0.5 - areaOf(q, 1, npv / s));
  },
});

const between = figureTemplate({
  id: 'V08.chance-of-an-npv-between-two-levels',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const sd = rng.int(4, 20) * LAKH;
    const apart = rng.pick([true, false]);
    const [za, zb] = [rng.int(2, 24) / 20, rng.int(4, 40) / 20];
    if (Math.abs(za - zb) < 0.3 || (!apart && za > zb)) return null;
    const mean = rng.int(10, 60) * LAKH;
    const side = apart ? 1 : rng.pick([1, -1]);
    const [lo, hi] = apart ? [mean - za * sd, mean + zb * sd] : side > 0 ? [mean + za * sd, mean + zb * sd] : [mean - zb * sd, mean - za * sd];
    if (!whole(lo, hi) || lo <= 0) return null;
    const answer = pct(apart ? mid(za) + mid(zb) : mid(zb) - mid(za));
    const other = pct(apart ? Math.abs(mid(zb) - mid(za)) : mid(zb) + mid(za));
    return {
      text: `The NPV of ${v.plan}, planned by ${v.firm}, is expected to be ${rupees(mean)}, with a standard deviation of ${rupees(sd)}. How likely is an NPV between ${rupees(tidy(lo))} and ${rupees(tidy(hi))}?`,
      tables: [middleTable([za, zb])],
      conventions: [CURVE],
      hints: ['On which side of the mean does each level lie?', 'The areas begin in the middle of the curve.'],
      working: [
        { title: 'Distances', text: `z = (${rupees(tidy(lo))} − ${rupees(mean)}) ÷ ${rupees(sd)} = ${f2(tidy((lo - mean) / sd))} and z = (${rupees(tidy(hi))} − ${rupees(mean)}) ÷ ${rupees(sd)} = ${f2(tidy((hi - mean) / sd))}` },
        { title: 'Areas', text: `${f4(mid(za))} and ${f4(mid(zb))}, both counted from the middle` },
        { title: 'Between the levels', text: apart ? `The mean lies between the levels: ${f4(mid(za))} + ${f4(mid(zb))} = ${say(answer)}%` : `Both levels lie on the same side of the mean: ${f4(mid(zb))} − ${f4(mid(za))} = ${say(answer)}%` },
      ],
      explanation: `The chance is ${say(answer)}%. ${apart ? 'With the mean between the levels, the two areas lie side by side and are added.' : 'With both levels on one side, the smaller area lies inside the larger one and is taken off.'}`,
      answer,
      errors: keyed(rng, [
        err(other, apart ? 'Subtracted the two areas.' : 'Added the two areas.', apart ? 'The levels lie on different sides of the mean.' : 'Both levels lie on the same side of the mean, so one area contains the other.'),
        err(tidy(100 - answer), 'Gave the chance of an NPV outside the two levels.', 'The question asks for the part between them.'),
        err(pct(mid(zb)), 'Used only one of the two levels.', 'This is the area from the mean to one level.'),
        err(pct(mid(za)), 'Used only one of the two levels.', 'This is the area from the mean to one level.'),
      ], 1),
    };
  }, 60),
  check(q) {
    const [mean = NaN, sd = NaN, lo = NaN, hi = NaN] = amounts(q);
    const area = (x: number) => Math.sign(x - mean) * areaOf(q, 0, Math.abs(tidy((x - mean) / sd)));
    return pct(area(hi) - area(lo));
  },
});

/** One tail of the curve and its z, as short tables print them. */
const TAILS = [[2.5, 1.96], [5, 1.645], [10, 1.28], [20, 0.84]] as const;
const tailTable = () => table(['Area of one tail', 'z'], TAILS.map(([a, z]) => [`${a}%`, String(z)]));

const safeOutlay = figureTemplate({
  id: 'V08.highest-outlay-for-a-wanted-safety',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [row, twin] = rng.pick([[1, 0], [2, 1], [3, 2]] as const);
    const [[tail, z], half] = [TAILS[row], TAILS[twin][1]];
    const mean = rng.int(40, 120) * LAKH;
    const sd = rng.int(8, 24) * LAKH;
    const answer = tidy(mean - z * sd);
    if (!whole(answer, mean - half * sd) || answer < 0.35 * mean) return null;
    return {
      text: `The present value of all inflows of ${v.plan}, planned by ${v.firm}, is expected to be ${rupees(mean)}, with a standard deviation of ${rupees(sd)}. The outlay is still being discussed with the builder. The board wants the chance of a negative NPV to be **not more than ${tail}%**. What is the highest outlay that it can agree to?`,
      tables: [tailTable()],
      conventions: ['Take the NPV as normally spread. The outlay is certain once it is agreed.'],
      hints: ['The outlay moves the expected NPV and leaves the spread as it is.', `Nil has to lie at least ${z} standard deviations below the expected NPV.`],
      working: [
        { title: 'Expected NPV that is needed', text: `${z} × ${rupees(sd)} = ${rupees(tidy(z * sd))}` },
        { title: 'Highest outlay', text: `${rupees(mean)} − ${rupees(tidy(z * sd))} = ${rupees(answer)}` },
      ],
      explanation: `The highest outlay is ${rupees(answer)}. An expected NPV of ${rupees(tidy(z * sd))} is the price of this safety. The higher the spread, the lower the outlay that the board can accept.`,
      answer,
      errors: keyed(rng, [
        err(tidy(mean - half * sd), 'Divided the chance over both tails.', 'Only the tail below nil counts. A very high NPV does no harm.'),
        err(tidy(mean + z * sd), 'Added the margin.', 'A higher outlay makes a negative NPV more likely.'),
        err(mean, 'Left no margin.', 'With this outlay the expected NPV is nil, and a negative one has a chance of 50%.'),
        err(tidy(mean - sd), 'Took one standard deviation as the margin.', `One standard deviation leaves a tail of about 16%. The board wants ${tail}%.`),
      ], 2),
    };
  }, 30),
  check(q) {
    const [mean = NaN, sd = NaN] = amounts(q);
    const tail = at(percents(q), 0);
    return tidy(mean - readNumber(rowsOf(q).find((r) => readNumber(r[0]) === tail)?.[1]) * sd);
  },
});

const boardRule = computedTextTemplate({
  id: 'V08.best-project-within-a-rule-on-risk',
  conceptId: 'c5',
  difficulty: 'complex',
  build: towards(['P', 'Q', 'R', 'S'], (rng, wanted) => {
    const v = pickVenture(rng);
    const [tail, z] = rng.pick([[5, 1.645], [10, 1.28]] as const);
    const ps = ['P', 'Q', 'R', 'S'].map((name) => {
      const mean = rng.int(8, 45) * LAKH;
      return { name, mean, sd: Math.round((mean / (rng.int(70, 300) / 100)) / (LAKH / 2)) * (LAKH / 2) };
    });
    type P = (typeof ps)[number];
    const ratio = (p: P) => p.mean / p.sd;
    const top = (xs: P[], g: (p: P) => number) => [...xs].sort((a, b) => g(b) - g(a))[0];
    const ok = ps.filter((p) => ratio(p) >= z);
    const [best, big, calm, sure] = [top(ok, (p) => p.mean), top(ps, (p) => p.mean), top(ps, (p) => -p.sd), top(ps, ratio)];
    if (!best || !big || !calm || !sure || best.name !== wanted || new Set([best, big, calm, sure].map((p) => p.name)).size < 4) return null;
    if (ps.some((p) => Math.abs(ratio(p) - z) < 0.06) || new Set(ps.map((p) => p.mean)).size < 4 || new Set(ps.map((p) => p.sd)).size < 4) return null;
    const name = (p: P) => `Project ${p.name}`;
    return {
      text: `${v.firm} can carry out one of four projects. Its board has a rule: the chance of a negative NPV must not be above ${tail}%. Among the projects that keep to the rule, the one with the highest expected NPV is taken. Which project is it?`,
      tables: [table(['Project', 'Expected NPV', 'Standard deviation of the NPV'], ps.map((p) => [p.name, rupees(p.mean), rupees(p.sd)]))],
      conventions: [`Take each NPV as normally spread. A tail of ${tail}% begins ${z} standard deviations from the mean.`],
      hints: ['How many standard deviations does the expected NPV lie above nil?'],
      working: [
        { title: 'Expected NPV ÷ standard deviation', text: ps.map((p) => `${p.name}: ${dec(ratio(p), 2)}`).join('; ') },
        { title: 'Rule', text: `At least ${z} is needed. ${ok.map((p) => p.name).join(', ').replace(/, (\w)$/, ' and $1')} ${ok.length === 1 ? 'keeps' : 'keep'} to it.` },
      ],
      explanation: `${name(best)} is taken. ${ok.length === 1 ? 'It is the only one that keeps to the rule.' : `Of the projects that keep to the rule, it has the highest expected NPV, ${rupees(best.mean)}.`} ${name(big)} would bring more on average, but with ${dec(ratio(big), 2)} it breaks the rule.`,
      correct: name(best),
      errors: [
        err(name(big), 'Went by the expected NPV alone.', `Nil lies only ${dec(ratio(big), 2)} standard deviations below its mean. The rule asks for ${z}.`, true),
        err(name(sure), 'Took the project with the least risk for each rupee.', `It keeps to the rule, but ${name(best)} does so too and has a higher expected NPV.`),
        err(name(calm), 'Took the project with the smallest standard deviation.', `In rupees its spread is the smallest. ${ratio(calm) >= z ? `It keeps to the rule, but ${name(best)} has a higher expected NPV.` : `But nil lies only ${dec(ratio(calm), 2)} standard deviations below its mean.`}`),
      ],
    };
  }, 1500),
  check(q) {
    const z = Number(/begins (\d\.\d+)/.exec((q.conventions ?? []).join(' '))?.[1]);
    const ok = rowsOf(q).map((r) => ({ n: r[0], m: readNumber(r[1]), s: readNumber(r[2]) })).filter((r) => r.m / r.s >= z);
    return `Project ${ok.reduce((a, b) => (b.m > a.m ? b : a)).n}`;
  },
});

export const curveTemplates: Template[] = [belowNil, indexAbove, lossFromYears, between, safeOutlay, boardRule].map((t) => twoMarks(t as Template));
