/** V12 figure templates: one run of a project. Ranges (c1), several factors (c2), the NPV of a run (c3), linked factors (c5). */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { levelRun, linkedDraw, taxedRun, yearsRun } from '@/engine/investment/projectRuns';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { count, err, figureTemplate, grab } from '../C/costing.shared';
import {
  LAKHS, RULE, at, dec, draw, keyed, lakh, lakhs, likeliest, longRun, number, numbersTable, patiently, pickMaker, pickPlant, readNumbers, readUnsure, rowsOf, says, tidy, twoMarks, two, unsure, unsureTable,
} from './V12.shared';

const CASH = 'Yearly cash flow (₹ lakh)';
const OUT = 'Outlay (₹ lakh)';
const RATES = [8, 10, 12, 14, 15] as const;
const sumOf = (xs: readonly number[]) => tidy(xs.reduce((a, b) => a + b, 0));
const plus = (xs: readonly number[]) => xs.map((x) => lakh(x)).join(' + ');

// ---------------------------------------------------------------- c1

const threeYears = figureTemplate({
  id: 'V12.cash-of-three-drawn-years',
  conceptId: 'c1',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const u = unsure(rng, CASH, rng.int(8, 40), rng.int(3, 12), 4);
    const ns = [number(rng), number(rng), number(rng)];
    const xs = ns.map((n) => draw(u, n));
    const answer = sumOf(xs);
    if (new Set(xs).size < 2) return null;
    const next = ns.map((n) => at(u.values, Math.min(3, u.values.indexOf(draw(u, n)) + 1)));
    return {
      text: `The cash flow of ${s.plan} of ${s.firm} differs from year to year. The table shows its possible values, the same for every year. A run of three years uses the random numbers **${ns.map(two).join(', ')}**, one for each year. How much cash comes in over the three years of this run, before discounting?`,
      tables: [unsureTable(u)],
      conventions: [RULE],
      hints: ['Give each value as many numbers as its chance has per cents.', 'Then look up each random number.'],
      working: [...ns.map((n, i) => ({ title: `Year ${i + 1}`, text: `${says(u, n)}, so ${lakh(at(xs, i))}` })), { title: 'Together', text: `${plus(xs)} = ${lakh(answer)}` }],
      explanation: `The run brings ${lakh(answer)}. Each year has its own random number, so good and poor years follow each other by chance.`,
      answer,
      errors: keyed(rng, [
        err(3 * at(xs, 0), 'Used the first number for all three years.', 'Each year has its own random number.'),
        err(3 * longRun(u), 'Took the long-run average.', 'A run uses the values that its random numbers stand for.'),
        err(3 * likeliest(u), 'Took the likeliest value each time.', 'The random numbers decide, not the highest chance.'),
        err(sumOf(next), 'Read one line too far down.', `The first range begins with 00, not with ${two(at(u.chances, 0))}.`),
        err(sumOf(u.values.slice(0, 3)), 'Took the first three lines of the table.', 'The table lists values, not years.'),
      ], 4),
    };
  }, 40),
  check(q) {
    const u = readUnsure(q, 0);
    const ns = (/\*\*([\d, ]+)\*\*/.exec(q.prompt.text)?.[1] ?? '').split(', ').map(Number);
    return sumOf(ns.map((n) => draw(u, n)));
  },
});

// ---------------------------------------------------------------- c2

const oneYear = figureTemplate({
  id: 'V12.cash-of-a-run-with-three-factors',
  conceptId: 'c2',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickMaker(rng);
    const units = unsure(rng, 'Units a year', rng.step(2000, 6000, 500), rng.step(500, 1500, 500));
    const price = unsure(rng, 'Price per unit (₹)', rng.step(1600, 3000, 100), rng.step(100, 300, 50));
    const cost = unsure(rng, 'Cost per unit (₹)', rng.step(600, 1200, 50), rng.step(50, 200, 50));
    const fixed = rng.int(5, 25);
    const ns = [number(rng), number(rng), number(rng)] as const;
    const [n, p, c] = [draw(units, ns[0]), draw(price, ns[1]), draw(cost, ns[2])];
    const cash = (a: number, b: number, d: number) => tidy((a * (b - d)) / 1_00_000 - fixed);
    const answer = cash(n, p, c);
    if (answer < 3) return null;
    return {
      text: `${s.firm} simulates the yearly cash flow of ${s.plan}. Three factors are uncertain. Fixed costs paid in cash are ${lakh(fixed)} a year. What is the cash flow of the run whose random numbers stand in the last table?`,
      tables: [unsureTable(units), unsureTable(price), unsureTable(cost), numbersTable([['Units', ns[0]], ['Price', ns[1]], ['Cost', ns[2]]])],
      conventions: [RULE],
      hints: ['Look up each factor in its own table.', 'Units × (price − cost) − fixed costs.'],
      working: [{ title: 'Units', text: `${says(units, ns[0])}: ${count(n)}` }, { title: 'Price', text: `${says(price, ns[1])}: ₹ ${count(p)}` }, { title: 'Cost', text: `${says(cost, ns[2])}: ₹ ${count(c)}` }, { title: 'Cash flow', text: `${count(n)} × (₹ ${count(p)} − ₹ ${count(c)}) − ${lakh(fixed)} = ${lakh(answer)}` }],
      explanation: `The cash flow of this run is ${lakh(answer)}. Another run may join a high price with few units or a low cost with many. This is what a table of three cases cannot show.`,
      answer,
      errors: keyed(rng, [
        err(answer + fixed, 'Left out the fixed costs.', `${lakh(fixed)} has to be paid in every run.`),
        err(cash(longRun(units), longRun(price), longRun(cost)), 'Took the long-run averages.', 'A run uses the values that its random numbers stand for.'),
        err(cash(n, draw(price, ns[2]), draw(cost, ns[1])), 'Exchanged two random numbers.', `${two(ns[1])} belongs to the price and ${two(ns[2])} to the cost.`),
        err(cash(draw(units, ns[1]), draw(price, ns[0]), c), 'Exchanged two random numbers.', `${two(ns[0])} belongs to the units and ${two(ns[1])} to the price.`),
        err(cash(likeliest(units), likeliest(price), likeliest(cost)), 'Took the likeliest value of each factor.', 'The random numbers decide, not the highest chance.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 80),
  check(q) {
    const [u, p, c] = [0, 1, 2].map((t) => readUnsure(q, t));
    const ns = readNumbers(q, 3);
    return (draw(u!, at(ns, 0)) * (draw(p!, at(ns, 1)) - draw(c!, at(ns, 2)))) / 1_00_000 - (lakhs(q)[0] ?? NaN);
  },
});

const taxed = figureTemplate({
  id: 'V12.npv-after-tax-of-a-run',
  conceptId: 'c2',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const [years, ratePct, tax] = [rng.int(4, 8), rng.pick(RATES), rng.pick([20, 25, 30, 40])];
    const A = annuityFactor(ratePct, years, 3);
    const out = unsure(rng, OUT, rng.int(8, 40) * years, rng.int(1, 4) * years);
    const cash = unsure(rng, `${CASH}, before tax`, rng.int(16, 60), rng.int(3, 14));
    const ns = [number(rng), number(rng)] as const;
    const [o, c] = [draw(out, ns[0]), draw(cash, ns[1])];
    const dep = o / years;
    const answer = taxedRun(o, c, years, ratePct, tax);
    if (answer < 2 || answer > o || c <= dep) return null;
    const planDep = longRun(out) / years;
    return {
      text: `In a simulation of ${s.plan}, ${s.firm} draws the outlay and the yearly cash flow at random. The life is ${years} years, and tax is ${tax}%. What is the NPV after tax of the run whose random numbers stand in the last table?`,
      tables: [unsureTable(out), unsureTable(cash), numbersTable([['Outlay', ns[0]], ['Cash flow', ns[1]]])],
      conventions: [`${RULE} ₹ 1 a year for ${years} years at ${ratePct}% is worth ₹ ${dec(A, 3)} today.`, 'For tax, the outlay of the run is written off in equal parts over the life, down to nil. Tax is paid at the end of each year.'],
      hints: ['Which figures follow from the outlay that is drawn?', 'Tax falls on cash flow less depreciation.'],
      working: [
        { title: 'Outlay', text: `${says(out, ns[0])}: ${lakh(o)}, so depreciation is ${lakh(dep)} a year` },
        { title: 'Cash flow before tax', text: `${says(cash, ns[1])}: ${lakh(c)}` },
        { title: 'After tax', text: `${lakh(c)} − (${lakh(c)} − ${lakh(dep)}) × ${tax}% = ${lakh(c - ((c - dep) * tax) / 100)}` },
        { title: 'NPV', text: `${lakh(c - ((c - dep) * tax) / 100)} × ${dec(A, 3)} − ${lakh(o)} = ${lakh(answer)}` },
      ],
      explanation: `The NPV of this run is ${lakh(answer)}. The outlay that is drawn sets the depreciation as well, so tax has to be worked out anew in every run.`,
      answer,
      errors: keyed(rng, [
        err(levelRun(o, c, years, ratePct), 'Left out the tax.', `Tax of ${tax}% has to be paid on the profit.`),
        err(levelRun(o, (c * (100 - tax)) / 100, years, ratePct), 'Taxed the whole cash flow.', `Depreciation of ${lakh(dep)} is taken off first.`),
        err(levelRun(o, ((c - dep) * (100 - tax)) / 100, years, ratePct), 'Did not add depreciation back.', 'It is no cash.'),
        err(taxedRun(longRun(out), longRun(cash), years, ratePct, tax), 'Took the long-run averages.', 'A run uses the values that its random numbers stand for.'),
        err(levelRun(o, c - ((c - planDep) * tax) / 100, years, ratePct), 'Kept the depreciation on the average outlay.', 'The outlay of the run is written off, not the planned one.'),
        err(taxedRun(draw(out, ns[1]), draw(cash, ns[0]), years, ratePct, tax), 'Exchanged the two random numbers.', `${two(ns[0])} belongs to the outlay and ${two(ns[1])} to the cash flow.`),
      ].filter((e) => e.value > 0), 3),
    };
  }, 300),
  check(q) {
    const ns = readNumbers(q, 2);
    const [years, tax] = [grab(q, /life is (\d+) years/), grab(q, /tax is (\d+)%/)];
    const ratePct = Number(/years at (\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
    return taxedRun(draw(readUnsure(q, 0), at(ns, 0)), draw(readUnsure(q, 1), at(ns, 1)), years, ratePct, tax);
  },
});

// ---------------------------------------------------------------- c3

const runNpv = figureTemplate({
  id: 'V12.npv-of-one-run',
  conceptId: 'c3',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const [years, ratePct] = [rng.int(4, 8), rng.pick(RATES)];
    const A = annuityFactor(ratePct, years, 3);
    const out = unsure(rng, OUT, rng.step(50, 240, 5), rng.step(5, 25, 5));
    const cash = unsure(rng, CASH, rng.int(14, 60), rng.int(3, 12));
    const ns = [number(rng), number(rng)] as const;
    const [o, c] = [draw(out, ns[0]), draw(cash, ns[1])];
    const answer = levelRun(o, c, years, ratePct);
    if (answer < 2 || answer > 0.8 * o) return null;
    return {
      text: `${s.firm} simulates ${s.plan} with a life of ${years} years. Outlay and yearly cash flow are uncertain. What is the NPV of the run whose random numbers stand in the last table?`,
      tables: [unsureTable(out), unsureTable(cash), numbersTable([['Outlay', ns[0]], ['Cash flow', ns[1]]])],
      conventions: [RULE, `₹ 1 a year for ${years} years at ${ratePct}% is worth ₹ ${dec(A, 3)} today. In a run, the cash flow is the same in every year.`],
      hints: ['Look up both factors first.', 'Then it is an ordinary NPV.'],
      working: [{ title: 'Outlay', text: `${says(out, ns[0])}: ${lakh(o)}` }, { title: 'Cash flow', text: `${says(cash, ns[1])}: ${lakh(c)}` }, { title: 'NPV', text: `${lakh(c)} × ${dec(A, 3)} − ${lakh(o)} = ${lakh(answer)}` }],
      explanation: `The NPV of this run is ${lakh(answer)}. It is one possible future. Only many runs together say something about the project.`,
      answer,
      errors: keyed(rng, [
        err(levelRun(longRun(out), longRun(cash), years, ratePct), 'Took the long-run averages.', 'A run uses the values that its random numbers stand for.'),
        err(levelRun(draw(out, ns[1]), draw(cash, ns[0]), years, ratePct), 'Exchanged the two random numbers.', `${two(ns[0])} belongs to the outlay and ${two(ns[1])} to the cash flow.`),
        err(levelRun(likeliest(out), likeliest(cash), years, ratePct), 'Took the likeliest value of each factor.', 'The random numbers decide, not the highest chance.'),
        err(c * years - o, 'Did not discount.', 'Multiply by the annuity factor, not by the number of years.'),
        err(c * A, 'Left out the outlay.', 'This is the present value of the cash flows only.'),
      ].filter((e) => e.value > 0), 4),
    };
  }, 300),
  check(q) {
    const ns = readNumbers(q, 2);
    const A = Number(/is worth ₹ ([\d.]+) today/.exec(q.conventions[1] ?? '')?.[1]);
    return draw(readUnsure(q, 1), at(ns, 1)) * A - draw(readUnsure(q, 0), at(ns, 0));
  },
});

const drawnLife = figureTemplate({
  id: 'V12.npv-of-a-run-with-its-own-life',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const ratePct = rng.pick(RATES);
    const life = unsure(rng, 'Life (years)', rng.int(4, 6), 1);
    const cash = unsure(rng, CASH, rng.int(14, 60), rng.int(3, 12));
    const A = life.values.map((n) => annuityFactor(ratePct, n, 3));
    const outlay = rng.step(50, 260, 5);
    const ns = [number(rng), number(rng)] as const;
    const [c, n] = [draw(cash, ns[0]), draw(life, ns[1])];
    const f = annuityFactor(ratePct, n, 3);
    const answer = c * f - outlay;
    const mid = at(life.values, 1);
    if (answer < 2 || answer > 0.9 * outlay || n === mid && rng.bool()) return null;
    return {
      text: `${s.firm} simulates ${s.plan} that costs ${lakh(outlay)}. The yearly cash flow and the life are uncertain. What is the NPV of the run whose random numbers stand in the last table?`,
      tables: [unsureTable(cash), table(['Life (years)', 'Chance', `Annuity factor at ${ratePct}%`], life.values.map((v, i) => [String(v), `${at(life.chances, i)}%`, dec(at(A, i), 3)])), numbersTable([['Cash flow', ns[0]], ['Life', ns[1]]])],
      conventions: [RULE, 'In a run, the cash flow is the same in every year. At the end of its life the plant is worth nothing.'],
      hints: ['Two factors are drawn. Which one decides the annuity factor?'],
      working: [{ title: 'Cash flow', text: `${says(cash, ns[0])}: ${lakh(c)}` }, { title: 'Life', text: `${says(life, ns[1])}: ${n} years, factor ${dec(f, 3)}` }, { title: 'NPV', text: `${lakh(c)} × ${dec(f, 3)} − ${lakh(outlay)} = ${lakh(answer)}` }],
      explanation: `The NPV of this run is ${lakh(answer)}. Each run needs the annuity factor of its own life. An average life with an average factor would hide the short lives.`,
      answer,
      errors: keyed(rng, [
        err(c * annuityFactor(ratePct, mid, 3) - outlay, 'Used the factor of the middle life.', `This run lasts ${n} years.`),
        err(draw(cash, ns[1]) * annuityFactor(ratePct, draw(life, ns[0]), 3) - outlay, 'Exchanged the two random numbers.', `${two(ns[0])} belongs to the cash flow and ${two(ns[1])} to the life.`),
        err(c * at(A, 0) - outlay, 'Used the factor of the shortest life.', `This run lasts ${n} years.`),
        err(c * at(A, 2) - outlay, 'Used the factor of the longest life.', `This run lasts ${n} years.`),
        err(longRun(cash) * f - outlay, 'Took the average cash flow.', 'The random number decides the cash flow as well.'),
        err(c * n - outlay, 'Did not discount.', 'Multiply by the annuity factor, not by the number of years.'),
      ].filter((e) => e.value > 0), 4),
    };
  }, 300),
  check(q) {
    const ns = readNumbers(q, 2);
    const life = readUnsure(q, 1);
    const n = draw(life, at(ns, 1));
    const f = Number(at(rowsOf(q, 1), life.values.indexOf(n))[2]);
    return draw(readUnsure(q, 0), at(ns, 0)) * f - (lakhs(q)[0] ?? NaN);
  },
});

const yearByYear = figureTemplate({
  id: 'V12.npv-of-a-run-year-by-year',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const ratePct = rng.pick(RATES);
    const u = unsure(rng, CASH, rng.int(15, 60), rng.int(5, 20));
    const ns = [number(rng), number(rng), number(rng)];
    const xs = ns.map((n) => draw(u, n));
    const f = [1, 2, 3].map((y) => pvFactor(ratePct, y, 3));
    const outlay = rng.step(30, 220, 5);
    const answer = yearsRun(outlay, xs, ratePct);
    if (answer < 2 || answer > 0.7 * outlay || at(xs, 0) === at(xs, 2)) return null;
    return {
      text: `${s.firm} would spend ${lakh(outlay)} on ${s.plan} that runs for three years. The cash flow of **each year** is drawn by itself from the first table. What is the NPV of the run with the random numbers of the second table?`,
      tables: [unsureTable(u), table(['Year', 'Random number', `Factor at ${ratePct}%`], ns.map((n, i) => [String(i + 1), two(n), dec(at(f, i), 3)]))],
      conventions: [RULE],
      hints: ['Three numbers give three cash flows.', 'Each cash flow has the factor of its own year.'],
      working: [...ns.map((n, i) => ({ title: `Year ${i + 1}`, text: `${says(u, n)}: ${lakh(at(xs, i))} × ${dec(at(f, i), 3)} = ${lakh(at(xs, i) * at(f, i))}` })), { title: 'NPV', text: `${lakh(answer + outlay)} − ${lakh(outlay)} = ${lakh(answer)}` }],
      explanation: `The NPV of this run is ${lakh(answer)}. When the years are drawn one by one, a poor year can be made good by the next. So the NPVs spread less than with one draw for the whole life.`,
      answer,
      errors: keyed(rng, [
        err(yearsRun(outlay, [...xs].reverse(), ratePct), 'Turned the order of the years round.', 'The first random number belongs to year 1.'),
        err(yearsRun(outlay, [at(xs, 0), at(xs, 0), at(xs, 0)], ratePct), 'Used the first number for all years.', 'Each year has its own random number.'),
        err(sumOf(xs) - outlay, 'Did not discount.', 'Each cash flow has to be multiplied by the factor of its year.'),
        err(yearsRun(outlay, [longRun(u), longRun(u), longRun(u)], ratePct), 'Took the long-run average for each year.', 'The random numbers decide.'),
        err(sumOf(xs) * at(f, 2) - outlay, 'Discounted all years with the factor of year 3.', 'Earlier cash is worth more.'),
      ].filter((e) => e.value > 0), 4),
    };
  }, 300),
  check(q) {
    const u = readUnsure(q, 0);
    return rowsOf(q, 1).reduce((s, r) => s + draw(u, Number(r[1])) * Number(r[2]), -(lakhs(q)[0] ?? NaN));
  },
});

// ---------------------------------------------------------------- c5

const linked = figureTemplate({
  id: 'V12.contribution-when-price-follows-demand',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickMaker(rng);
    const units = unsure(rng, 'Units a year', rng.step(2000, 6000, 1000), rng.step(1000, 2000, 500));
    const low = 100 * rng.int(5, 12);
    const values = [low, low + rng.step(100, 300, 50)];
    const chances = [rng.pick([70, 75, 80, 85]), rng.pick([45, 50, 55]), rng.pick([10, 15, 20, 25])].map((a) => [a, 100 - a]);
    const ns = [number(rng), number(rng)] as const;
    const [u, m] = linkedDraw({ values: units.values, chances: units.chances, number: ns[0] }, { values, chances, number: ns[1] });
    const i = units.values.indexOf(u);
    const answer = tidy((u * m) / 1_00_000);
    // The row must matter: another row would give the other margin.
    const elsewhere = chances.map((c) => linkedDraw({ values: [0], chances: [100], number: 0 }, { values, chances: [c], number: ns[1] })[1]);
    if (new Set(elsewhere).size < 2) return null;
    const other = at(values, m === values[0] ? 1 : 0);
    return {
      text: `At ${s.firm}, customers pay more when demand is strong. So a simulation of ${s.plan} first draws the units and then the contribution per unit **from the row that belongs to them**. What is the contribution of the run with the random numbers of the last table?`,
      tables: [
        unsureTable(units),
        table(['Units a year', `Chance of ₹ ${values[0]} a unit`, `Chance of ₹ ${values[1]} a unit`], units.values.map((v, k) => [count(v), `${at(at(chances, k), 0)}%`, `${at(at(chances, k), 1)}%`])),
        numbersTable([['Units', ns[0]], ['Contribution per unit', ns[1]]]),
      ],
      conventions: ['The numbers 00 to 99 are given to the values in the order in which they are printed, beginning with 00.'],
      hints: ['Draw the units first. Then stay in their row of the second table.'],
      working: [
        { title: 'Units', text: `${says(units, ns[0])}: ${count(u)}` },
        { title: 'Contribution per unit', text: `Row for ${count(u)} units: 00–${two(at(at(chances, i), 0) - 1)} stand for ₹ ${values[0]}. ${two(ns[1])} gives ₹ ${m}` },
        { title: 'Contribution', text: `${count(u)} × ₹ ${m} = ${lakh(answer)}` },
      ],
      explanation: `The contribution is ${lakh(answer)}. The units drawn first set the chances of the margin. Drawing both factors by themselves would mix strong demand with low margins too often.`,
      answer,
      errors: keyed(rng, [
        err((u * other) / 1_00_000, 'Read the wrong row for the margin.', `The row for ${count(u)} units decides.`),
        err((u * tidy((at(values, 0) * at(at(chances, i), 0) + at(values, 1) * at(at(chances, i), 1)) / 100)) / 1_00_000, 'Took the average margin of the row.', 'The second random number picks one of the two margins.'),
        err((longRun(units) * m) / 1_00_000, 'Took the average number of units.', 'The first random number decides the units.'),
        err((u * tidy((at(values, 0) + at(values, 1)) / 2)) / 1_00_000, 'Took the middle of the two margins.', 'The second random number picks one of them.'),
        err((at(units.values, i === 2 ? 1 : i + 1) * m) / 1_00_000, 'Read the wrong line for the units.', `${says(units, ns[0])}.`),
      ], 3),
    };
  }, 200),
  check(q) {
    const units = readUnsure(q, 0);
    const [, a, b] = (q.prompt.tables?.[1]?.head ?? []).map((h) => Number(/₹ (\d+)/.exec(h)?.[1]));
    const [n1 = NaN, n2 = NaN] = readNumbers(q, 2);
    const [u, m] = linkedDraw({ values: units.values, chances: units.chances, number: n1 }, { values: [a ?? NaN, b ?? NaN], chances: rowsOf(q, 1).map((r) => [parseInt(r[1] ?? '', 10), parseInt(r[2] ?? '', 10)]), number: n2 });
    return (u * m) / 1_00_000;
  },
});

const twoLinkedYears = figureTemplate({
  id: 'V12.npv-when-one-year-leads-to-the-next',
  conceptId: 'c5',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const s = pickPlant(rng);
    const ratePct = rng.pick(RATES);
    const first = unsure(rng, 'Cash flow of year 1 (₹ lakh)', rng.int(20, 60), rng.int(8, 25));
    const values = first.values.map((v) => v + rng.int(2, 6));
    const chances = [rng.pick([[60, 30, 10], [65, 25, 10], [55, 30, 15]]), rng.pick([[20, 60, 20], [25, 50, 25], [15, 60, 25]]), rng.pick([[10, 30, 60], [10, 25, 65], [15, 30, 55]])];
    const ns = [number(rng), number(rng)] as const;
    const [a, b] = linkedDraw({ values: first.values, chances: first.chances, number: ns[0] }, { values, chances, number: ns[1] });
    const i = first.values.indexOf(a);
    const f = [1, 2].map((y) => pvFactor(ratePct, y, 3));
    const outlay = rng.step(30, 140, 2);
    const answer = yearsRun(outlay, [a, b], ratePct);
    const inRow = (k: number) => linkedDraw({ values: [0], chances: [100], number: 0 }, { values, chances: [at(chances, k)], number: ns[1] })[1];
    const others = [0, 1, 2].filter((k) => k !== i).map(inRow).filter((x) => x !== b);
    if (answer < 2 || answer > 0.7 * outlay || others.length === 0) return null;
    const rowMean = tidy(at(chances, i).reduce((t, c, k) => t + (c * at(values, k)) / 100, 0));
    return {
      text: `${s.firm} would spend ${lakh(outlay)} on ${s.plan} that runs for two years. A good first year makes a good second one more likely. So the cash flow of year 2 is drawn from the row that belongs to the result of year 1. What is the NPV of the run with the random numbers of the last table?`,
      tables: [
        unsureTable(first),
        table(['Year 1 (₹ lakh)', ...values.map((v) => `Chance of ${v} in year 2`)], first.values.map((v, k) => [String(v), ...at(chances, k).map((c) => `${c}%`)])),
        table(['Year', 'Random number', `Factor at ${ratePct}%`], ns.map((n, k) => [String(k + 1), two(n), dec(at(f, k), 3)])),
      ],
      conventions: ['The numbers 00 to 99 are given to the values in the order in which they are printed, beginning with 00.'],
      hints: ['Find the cash flow of year 1. It decides the row for year 2.', 'Discount each year with its own factor.'],
      working: [
        { title: 'Year 1', text: `${says(first, ns[0])}: ${lakh(a)}` },
        { title: 'Year 2', text: `Row for ${a}: ${two(ns[1])} gives ${lakh(b)}` },
        { title: 'Present values', text: `${lakh(a)} × ${dec(at(f, 0), 3)} + ${lakh(b)} × ${dec(at(f, 1), 3)} = ${lakh(answer + outlay)}` },
        { title: 'NPV', text: `${lakh(answer + outlay)} − ${lakh(outlay)} = ${lakh(answer)}` },
      ],
      explanation: `The NPV of this run is ${lakh(answer)}. Linked years make good and bad runs more extreme, so the spread of the NPV is wider than with years that do not hang together.`,
      answer,
      errors: keyed(rng, [
        err(yearsRun(outlay, [a, at(others, 0)], ratePct), 'Read another row for year 2.', `Year 1 brought ${lakh(a)}, so this row counts.`),
        err(yearsRun(outlay, [a, rowMean], ratePct), 'Took the average of the row.', 'The second random number picks one value.'),
        err(a + b - outlay, 'Did not discount.', 'Each cash flow has to be multiplied by its factor.'),
        err(yearsRun(outlay, [longRun(first), b], ratePct), 'Took the average cash flow for year 1.', 'The first random number decides.'),
        err((a + b) * at(f, 1) - outlay, 'Discounted both years for two years.', 'Year 1 has its own factor.'),
        err(yearsRun(outlay, [a, a], ratePct), 'Let year 2 repeat year 1.', 'A good year makes another one more likely, not certain.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 400),
  check(q) {
    const first = readUnsure(q, 0);
    const values = (q.prompt.tables?.[1]?.head ?? []).slice(1).map((h) => Number(/of (\d+) in/.exec(h)?.[1]));
    const [r1, r2] = rowsOf(q, 2);
    const [a, b] = linkedDraw({ values: first.values, chances: first.chances, number: Number(r1?.[1]) }, { values, chances: rowsOf(q, 1).map((r) => r.slice(1).map((x) => parseInt(x, 10))), number: Number(r2?.[1]) });
    return a * Number(r1?.[2]) + b * Number(r2?.[2]) - (lakhs(q)[0] ?? NaN);
  },
});

export const runTemplates: Template[] = [threeYears, oneYear, taxed, runNpv, drawnLife, yearByYear, linked, twoLinkedYears].map((t) => twoMarks(t as Template));
