/** V11 figure templates: tax (c4), scenarios and several changes at once (c5), and acting on the ranking (c7). */
import { annuityFactor } from '@/engine/finance/investment';
import { expectedNpv, extraUnits, lastTaxRate, margin, marginOf, planNpv, valueBehind, type Factor } from '@/engine/investment/sensitivity';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { computedTextTemplate, count, err, figureTemplate, grab, percents } from '../C/costing.shared';
import { PERCENT } from '../shared/objective';
import {
  LAKHS, WAY, asPlan, at, dec, factorNote, keyed, lakh, lakhs, patiently, pickGoods, pickUnitPlan, pickValues, planOf, readStory, readValues, rowsOf, sensible, story, tidy, twoMarks, valuesTable,
} from './V11.shared';

const p2 = (x: number) => `${dec(x)}%`;
const TAX = 'Tax is paid at the end of the year in which the profit is made.';
const WRITE_OFF = 'For tax, the outlay is written off in equal parts over the life, down to nil.';

// ---------------------------------------------------------------- c4

const taxedPrice = figureTemplate({
  id: 'V11.margin-of-the-price-after-tax',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct, tax] = [rng.int(4, 8), rng.pick([8, 10, 12, 15]), rng.pick([20, 25, 30, 35, 40])];
    const A = annuityFactor(ratePct, years, 3);
    const onPrice = rng.pick([true, false]);
    const line = rng.step(60, 300, 5);
    const other = onPrice ? tidy(line * rng.pick([0.4, 0.5, 0.6])) : tidy(line * rng.pick([1.6, 2, 2.4]));
    const npv = rng.step(6, 60, 1);
    const after = (line * (100 - tax)) / 100;
    const answer = margin(npv, after * A);
    if (answer < 1.5 || answer > 30) return null;
    const name = onPrice ? 'selling price' : 'variable cost per unit';
    const [sales, variable] = onPrice ? [line, other] : [other, line];
    return {
      text: `After tax at ${tax}%, a project of ${g.firm} for ${g.many} has an NPV of ${lakh(npv)}. Sales receipts are ${lakh(sales)} a year and variable costs ${lakh(variable)} a year, both before tax, for ${years} years. By how many per cent may the **${name}** ${onPrice ? 'fall' : 'rise'} before the NPV is nil?`,
      conventions: [factorNote({ years, ratePct, factor: A }), `${TAX} The firm has enough other profit to use every tax saving at once.`],
      hints: [`What does the firm lose, after tax, when the ${name} ${onPrice ? 'falls' : 'rises'} by 1%?`],
      working: [
        { title: 'After tax', text: `${lakh(line)} × (1 − ${tax / 100}) = ${lakh(after)} a year` },
        { title: 'Present value', text: `${lakh(after)} × ${dec(A, 3)} = ${lakh(after * A)}` },
        { title: 'Margin', text: `${lakh(npv)} ÷ ${lakh(after * A)} = ${p2(answer)}` },
      ],
      explanation: `The ${name} may ${onPrice ? 'fall' : 'rise'} by ${p2(answer)}. The state bears ${tax}% of each rupee lost, so the NPV after tax must be set against the line **after tax**.`,
      answer,
      errors: keyed(rng, [
        err(margin(npv, line * A), 'Set an NPV after tax against a line before tax.', `Of each rupee lost, the firm bears only ${100 - tax} paise.`),
        err(margin(npv, (line * tax * A) / 100), 'Kept the part that goes to the state.', `The firm bears 1 − ${tax / 100} of a change.`),
        err(margin(npv, ((sales - variable) * (100 - tax) * A) / 100), 'Set the NPV against contribution.', `Contribution moves with the units, not with the ${name} alone.`),
        err(margin(npv, ((onPrice ? variable : sales) * (100 - tax) * A) / 100), `Took the line of the ${onPrice ? 'variable costs' : 'sales receipts'}.`, `The ${name} moves the ${onPrice ? 'sales receipts' : 'variable costs'}.`),
        err(margin(npv, after * years), 'Added up the years without discounting.', 'The NPV is money of today, so the line must be too.'),
      ], 2),
    };
  }, 60),
  check(q) {
    const [tax = NaN] = percents(q);
    const [npv = NaN, sales = NaN, variable = NaN] = lakhs(q);
    const A = Number(/is worth ₹ ([\d.]+) today/.exec(q.conventions[0] ?? '')?.[1]);
    const f = q.prompt.text.includes('**selling price**') ? 'price' : 'variable';
    return margin(npv, valueBehind({ outlay: 0, sales, variable, fixed: 0, annuity: A, taxPct: tax, years: 1 }, f));
  },
});

const taxedOutlay = figureTemplate({
  id: 'V11.margin-of-the-outlay-after-tax',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct, tax] = [rng.int(4, 8), rng.pick([8, 10, 12, 15]), rng.pick([20, 25, 30, 35, 40])];
    const A = annuityFactor(ratePct, years, 3);
    const outlay = rng.step(60, 400, 5);
    const cash = rng.int(20, 140);
    const dep = outlay / years;
    if (!Number.isInteger(tidy(dep * 100)) || cash <= dep) return null;
    const flow = tidy(cash - ((cash - dep) * tax) / 100);
    const npv = tidy(flow * A - outlay);
    const saved = (dep * tax * A) / 100;
    const answer = margin(npv, outlay - saved);
    if (npv < 0.03 * outlay || answer > 45) return null;
    return {
      text: `A line of ${g.firm} for ${g.many} costs ${lakh(outlay)} and brings ${lakh(cash)} in cash a year before tax, for ${years} years. Tax is ${tax}%. By how many per cent may the **outlay** rise before the NPV after tax is nil?`,
      conventions: [factorNote({ years, ratePct, factor: A }), `${WRITE_OFF} ${TAX} A higher outlay is written off in the same way.`],
      hints: ['Find the NPV after tax first.', 'A dearer machine also saves more tax. What does one more rupee of outlay really cost?'],
      working: [
        { title: 'Written off a year', text: `${lakh(outlay)} ÷ ${years} = ${lakh(dep)}` },
        { title: 'Cash after tax', text: `${lakh(cash)} − (${lakh(cash)} − ${lakh(dep)}) × ${tax}% = ${lakh(flow)} a year` },
        { title: 'NPV', text: `${lakh(flow)} × ${dec(A, 3)} − ${lakh(outlay)} = ${lakh(npv)}` },
        { title: 'Outlay less tax saved on it', text: `${lakh(outlay)} − ${lakh(dep)} × ${tax}% × ${dec(A, 3)} = ${lakh(outlay - saved)}` },
        { title: 'Margin', text: `${lakh(npv)} ÷ ${lakh(outlay - saved)} = ${p2(answer)}` },
      ],
      explanation: `The outlay may rise by ${p2(answer)}. A higher outlay also means more depreciation and less tax. So a rise costs less than it seems, and the margin is wider than NPV ÷ outlay.`,
      answer,
      errors: keyed(rng, [
        err(margin(npv, outlay), 'Left out the tax saved on a higher outlay.', `Depreciation on the outlay saves tax worth ${lakh(saved)} today.`),
        err(margin(npv, (outlay * (100 - tax)) / 100), 'Took the whole tax saving at once.', `It is spread over ${years} years and has to be discounted.`),
        err(margin(npv, outlay + saved), 'Added the tax saved to the outlay.', 'It makes the outlay cheaper.'),
        err(margin(cash * A - outlay, outlay), 'Worked without tax.', 'The question asks for the NPV after tax.'),
        err(margin(npv, saved), 'Set the NPV against the tax saved alone.', 'The outlay is the sum that rises. The tax saved is taken off it.'),
      ], 2),
    };
  }, 200),
  check(q) {
    const [outlay = NaN, cash = NaN] = lakhs(q);
    const A = Number(/is worth ₹ ([\d.]+) today/.exec(q.conventions[0] ?? '')?.[1]);
    return marginOf({ outlay, sales: cash, variable: 0, fixed: 0, annuity: A, taxPct: grab(q, /Tax is (\d+)%/), years: grab(q, /for (\d+) years/) }, 'outlay');
  },
});

const taxRoom = figureTemplate({
  id: 'V11.tax-rate-at-which-the-npv-is-nil',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct, tax] = [rng.int(4, 8), rng.pick([8, 10, 12, 15]), rng.pick([20, 25, 30])];
    const A = annuityFactor(ratePct, years, 3);
    const outlay = rng.step(60, 400, 5);
    const cash = rng.int(20, 140);
    const dep = outlay / years;
    if (!Number.isInteger(tidy(dep * 100)) || cash <= 1.1 * dep) return null;
    const before = tidy(cash * A - outlay);
    const profit = cash - dep;
    const answer = lastTaxRate({ outlay, sales: cash, variable: 0, fixed: 0, annuity: A, years });
    if (answer < tax + 4 || answer > 75) return null;
    const now = before - (profit * tax * A) / 100;
    return {
      text: `A line of ${g.firm} for ${g.many} costs ${lakh(outlay)} and brings ${lakh(cash)} in cash a year before tax, for ${years} years. The plan rests on a tax rate of ${tax}%. The board fears a higher one. At which tax rate is the NPV nil?`,
      conventions: [factorNote({ years, ratePct, factor: A }), `${WRITE_OFF} ${TAX} The cost of capital stays the same.`],
      hints: ['What would the NPV be without any tax?', 'On which yearly sum is tax paid? What is all tax worth today at a rate of 100%?'],
      working: [
        { title: 'NPV without tax', text: `${lakh(cash)} × ${dec(A, 3)} − ${lakh(outlay)} = ${lakh(before)}` },
        { title: 'Yearly profit that is taxed', text: `${lakh(cash)} − ${lakh(outlay)} ÷ ${years} = ${lakh(profit)}` },
        { title: 'Its present value', text: `${lakh(profit)} × ${dec(A, 3)} = ${lakh(profit * A)}` },
        { title: 'Tax rate that takes the whole NPV', text: `${lakh(before)} ÷ ${lakh(profit * A)} = ${p2(answer)}` },
      ],
      explanation: `The NPV is nil at a tax rate of ${p2(answer)}. At ${tax}% it is ${lakh(now)}. Tax falls on the profit after depreciation, not on the whole cash flow.`,
      answer,
      errors: keyed(rng, [
        err(margin(before, cash * A), 'Taxed the whole cash flow.', `Depreciation of ${lakh(dep)} a year is free of tax.`),
        err(answer - tax, 'Gave the distance from the planned rate.', 'The question asks for the rate itself.'),
        err(margin(now, profit * A), 'Started from the NPV after tax.', 'This gives only the rise that can still be borne.'),
        err(margin(before, outlay), 'Set the NPV against the outlay.', 'Tax is paid on the yearly profit.'),
        err(100 - answer, 'Gave what is left after tax.', 'At this share of the profit the firm would keep, not pay.'),
      ], 2),
    };
  }, 200),
  check(q) {
    const [outlay = NaN, cash = NaN] = lakhs(q);
    const A = Number(/is worth ₹ ([\d.]+) today/.exec(q.conventions[0] ?? '')?.[1]);
    // The NPV is a straight line in the tax rate: two points are enough.
    const at0 = planNpv({ outlay, sales: cash, variable: 0, fixed: 0, annuity: A });
    const at50 = planNpv({ outlay, sales: cash, variable: 0, fixed: 0, annuity: A, taxPct: 50, years: grab(q, /for (\d+) years/) });
    return (50 * at0) / (at0 - at50);
  },
});

// ---------------------------------------------------------------- c5

const caseNpv = figureTemplate({
  id: 'V11.npv-of-the-worst-or-best-case',
  conceptId: 'c5',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const ratePct = rng.pick([8, 10, 12, 15]);
    const n = rng.int(5, 7);
    const lives = [n - rng.int(1, 2), n, n + rng.int(1, 2)] as const;
    const A = lives.map((y) => annuityFactor(ratePct, y, 3));
    const cash = rng.int(30, 80);
    const cashes = [cash - rng.int(3, 14), cash, cash + rng.int(3, 14)];
    const outlay = rng.step(80, 400, 5);
    const outlays = [outlay + rng.step(5, 30, 5), outlay, outlay - rng.step(5, 20, 5)];
    const npvs = [0, 1, 2].map((i) => tidy(at(cashes, i) * at(A, i) - at(outlays, i)));
    if (at(npvs, 0) > -4 || at(npvs, 1) < 3) return null;
    const worst = rng.pick([true, false]);
    const i = worst ? 0 : 2;
    const [c, f, o] = [at(cashes, i), at(A, i), at(outlays, i)];
    const answer = Math.abs(at(npvs, i));
    // A present value that ends on half a paisa, less a larger outlay, would not add up as printed.
    if (worst && Math.abs(tidy(answer * 1000) % 10 - 5) < 1e-6) return null;
    const s = worst ? -1 : 1;
    return {
      text: `${g.firm} has worked out three cases for a new line for ${g.many}. ${worst ? 'By how much does the NPV lie **below nil** in the worst case?' : 'What is the NPV in the best case?'}`,
      tables: [table(['Item', 'Worst', 'Base', 'Best'], [['Outlay (₹ lakh)', ...outlays.map(String)], ['Cash flow a year (₹ lakh)', ...cashes.map(String)], ['Life (years)', ...lives.map(String)], [`Annuity factor at ${ratePct}%`, ...A.map((a) => dec(a, 3))]])],
      hints: ['Stay in one column.', 'Cash flow a year × factor, less the outlay.'],
      working: [{ title: 'Present value', text: `${lakh(c)} × ${dec(f, 3)} = ${lakh(c * f)}` }, { title: 'NPV', text: `${lakh(c * f)} − ${lakh(o)} = ${lakh(at(npvs, i))}` }],
      explanation: `In the ${worst ? 'worst' : 'best'} case the NPV is ${lakh(at(npvs, i))}. A scenario changes all factors that belong together, not only one.`,
      answer,
      errors: keyed(rng, [
        err(s * (c * at(A, 1) - o), 'Took the life of the base case.', 'Life belongs to the case as well.'),
        err(s * (c * f - outlay), 'Took the outlay of the base case.', 'Each case has its own outlay.'),
        err(Math.abs(at(npvs, 1)), 'Gave the base case.', `The question asks for the ${worst ? 'worst' : 'best'} case.`),
        err(s * (cash * f - o), 'Took the cash flow of the base case.', 'Each case has its own cash flow.'),
        err(Math.abs(c * at(lives, i) - o), 'Did not discount.', 'Multiply by the factor, not by the number of years.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 200),
  check(q) {
    const col = q.prompt.text.includes('worst case?') ? 1 : 3;
    const [o, c, , f] = rowsOf(q).map((r) => Number(r[col]));
    return Math.abs((c as number) * (f as number) - (o as number));
  },
});

const averageRoom = figureTemplate({
  id: 'V11.outlay-the-average-case-can-bear',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const outlay = rng.step(80, 300, 10);
    const chances = rng.pick([[20, 50, 30], [30, 50, 20], [25, 50, 25], [20, 60, 20], [30, 40, 30], [10, 60, 30], [40, 40, 20]] as const);
    const pvs = [outlay - rng.int(20, 70), outlay + rng.int(5, 40), outlay + rng.int(45, 120)];
    const cases = chances.map((chance, i) => ({ chance, npv: at(pvs, i) - outlay }));
    const mean = tidy(expectedNpv(cases));
    const answer = margin(mean, outlay);
    if (mean < 3 || at(pvs, 0) < 20 || Math.abs(mean - at(pvs, 1) + outlay) < 2) return null;
    const pv = tidy(mean + outlay);
    return {
      text: `${g.firm} would spend ${lakh(outlay)} on a line for ${g.many}. The table shows what the later cash flows are worth today in three cases. By how many per cent may the outlay rise, the same in every case, before the **expected** NPV is nil?`,
      tables: [table(['Case', 'Chance', 'Present value of cash flows (₹ lakh)'], ['Worst', 'Base', 'Best'].map((n, i) => [n, `${at(chances, i)}%`, String(at(pvs, i))]))],
      hints: ['Weigh the three present values with their chances.', 'How much of the outlay is the expected NPV?'],
      working: [
        { title: 'Expected present value', text: `${chances.map((c, i) => `${at(pvs, i)} × ${c / 100}`).join(' + ')} = ${lakh(pv)}` },
        { title: 'Expected NPV', text: `${lakh(pv)} − ${lakh(outlay)} = ${lakh(mean)}` },
        { title: 'Margin', text: `${lakh(mean)} ÷ ${lakh(outlay)} = ${p2(answer)}` },
      ],
      explanation: `The outlay may rise by ${p2(answer)}. This holds for the average. In the worst case the project loses money at the planned outlay already.`,
      answer,
      errors: keyed(rng, [
        err(margin((at(pvs, 0) + at(pvs, 1) + at(pvs, 2)) / 3 - outlay, outlay), 'Weighed the three cases alike.', 'Each case counts with its own chance.'),
        err(margin(at(pvs, 1) - outlay, outlay), 'Used the base case only.', 'The expected NPV contains all three cases.'),
        err(margin(mean, pv), 'Set the NPV against the present value of the cash flows.', 'The outlay is what rises.'),
        err(margin(at(pvs, 2) - outlay, outlay), 'Used the best case.', 'The expected NPV contains all three cases.'),
        err(margin(expectedNpv([{ chance: at(chances, 2), npv: at(cases, 0).npv }, at(cases, 1), { chance: at(chances, 0), npv: at(cases, 2).npv }]), outlay), 'Exchanged the chances of worst and best.', 'Read each chance beside its own case.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 100),
  check(q) {
    const [outlay = NaN] = lakhs(q);
    return margin(expectedNpv(rowsOf(q).map((r) => ({ chance: Number((r[1] ?? '').replace('%', '')), npv: Number(r[2]) - outlay }))), outlay);
  },
});

const together = figureTemplate({
  id: 'V11.npv-when-two-factors-move-together',
  conceptId: 'c5',
  difficulty: 'complex',
  format: LAKHS,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const v = pickValues(rng);
    if (!sensible(v)) return null;
    const cut = rng.pick([true, false]);
    const [a, b] = [rng.pick([4, 5, 8, 10, 12]), rng.pick([5, 10, 15, 20, 25])];
    const [dp, du] = cut ? [-a, b] : [a, -b];
    const [S, C] = [tidy(v.sales * (1 + dp / 100) * (1 + du / 100)), tidy(v.variable * (1 + du / 100))];
    const p = planOf(v);
    const answer = tidy(planNpv(p, { price: dp, units: du }));
    if (answer < 3 || answer > 200) return null;
    const separate = tidy(planNpv(p, { price: dp }) + planNpv(p, { units: du }) - v.npv);
    return {
      text: `The table shows a project of ${g.firm} to make ${g.many}. The sales head expects that a price ${cut ? `cut of ${a}%` : `rise of ${a}%`} would ${cut ? `lift the units sold by ${b}%` : `lower the units sold by ${b}%`} in every year. What would the NPV be with **both** changes?`,
      tables: [valuesTable(v)],
      conventions: ['Variable costs per unit, fixed costs and outlay stay as planned. Tax is left out.'],
      hints: ['Sales receipts depend on price and units. Multiply both changes.', 'Which cost moves with the units?'],
      working: [
        { title: 'Sales receipts', text: `${lakh(v.sales)} × ${dec(1 + dp / 100)} × ${dec(1 + du / 100)} = ${lakh(S)}` },
        { title: 'Variable costs', text: `${lakh(v.variable)} × ${dec(1 + du / 100)} = ${lakh(C)}` },
        { title: 'NPV', text: `${lakh(S)} − ${lakh(C)} − ${lakh(v.fixed)} − ${lakh(v.outlay)} = ${lakh(answer)}` },
      ],
      explanation: `The NPV would be ${lakh(answer)}, against ${lakh(v.npv)} in the plan. The two changes belong together, so testing them one by one and adding up the effects does not give the right result.`,
      answer,
      errors: keyed(rng, [
        err(separate, 'Added up two separate effects.', `The new units are sold at the new price. The two changes multiply.`),
        err(tidy(S - v.variable - v.fixed - v.outlay), 'Left the variable costs as planned.', 'They move with the units.'),
        err(tidy(planNpv(p, { price: dp + du })), 'Added the two percentages and moved the receipts only.', 'The two changes multiply, and variable costs move with the units.'),
        err(tidy(S - C - v.fixed * (1 + du / 100) - v.outlay), 'Moved the fixed costs too.', 'They do not change with the units.'),
        err(tidy(planNpv(p, { units: du })), 'Left out the change of the price.', 'Both changes happen together.'),
      ].filter((e) => e.value > 0), 2),
    };
  }, 200),
  check(q) {
    const [a = NaN, b = NaN] = percents(q);
    const cut = q.prompt.text.includes('price cut');
    return planNpv(planOf(readValues(q)), { price: cut ? -a : a, units: cut ? b : -b });
  },
});

// ---------------------------------------------------------------- c7

const moreUnits = figureTemplate({
  id: 'V11.extra-units-that-save-a-price-cut',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const u = pickUnitPlan(rng);
    if (u === null) return null;
    const by = rng.pick([5, 8, 10, 12, 15, 20]);
    const price = tidy((u.price * (100 - by)) / 100);
    const each = tidy(price - u.cost);
    if (!Number.isInteger(price) || each < 0.35 * (u.price - u.cost)) return null;
    const need = u.outlay / u.factor + u.fixed;
    const answer = extraUnits(u.units, need * 1_00_000, each);
    const p = asPlan(u);
    if (answer < 3 || answer > 70 || planNpv(p, { price: -by }) > -2) return null;
    const old = u.price - u.cost;
    return {
      text: `${story(u)} A rival forces the firm to cut the price by ${by}%. By how many per cent must the units then **exceed the plan** so that the NPV is just nil?`,
      conventions: [factorNote(u), 'Cost per unit, fixed costs and outlay stay as planned. Tax is left out.'],
      hints: ['How much contribution a year is needed for an NPV of nil?', 'What does each unit still bring after the cut?'],
      working: [
        { title: 'Contribution needed a year', text: `${lakh(u.outlay)} ÷ ${dec(u.factor, 3)} + ${lakh(u.fixed)} = ${lakh(need)}` },
        { title: 'Contribution per unit after the cut', text: `₹ ${price} − ₹ ${u.cost} = ₹ ${each}` },
        { title: 'Units needed', text: `${lakh(need)} ÷ ₹ ${each} = ${count(Math.round((need * 1_00_000) / each))}` },
        { title: 'Above the plan', text: `${count(Math.round((need * 1_00_000) / each))} ÷ ${count(u.units)} − 1 = ${p2(answer)}` },
      ],
      explanation: `The units must rise by ${p2(answer)}. The cut takes ₹ ${u.price - price} off a contribution of ₹ ${old}, so a small cut asks for many more units.`,
      answer,
      errors: keyed(rng, [
        err(extraUnits(u.units, u.units * old, each), 'Kept the NPV of the plan.', 'The question asks for an NPV of nil. Less contribution is enough for that.'),
        err(by, 'Matched the cut with the same percentage.', 'Each unit loses a much larger share of its contribution than of its price.'),
        err(extraUnits(u.units, (u.outlay / u.factor) * 1_00_000, each), 'Left out the fixed costs.', `${lakh(u.fixed)} a year has to be covered as well.`),
        err(extraUnits(u.units, (u.outlay / u.years + u.fixed) * 1_00_000, each), 'Shared out the outlay without interest.', 'Divide it by the factor, not by the number of years.'),
        err((100 * (old - each)) / old, 'Gave the share of contribution that is lost.', 'The units must make up for it on the smaller contribution that is left.'),
      ].filter((e) => e.value > 0), 2),
    };
  }, 400),
  check(q) {
    const s = readStory(q);
    const price = s.price * (1 - grab(q, /cut the price by (\d+)%/) / 100);
    return 100 * ((s.outlay / s.factor + s.fixed) / ((s.units * (price - s.cost)) / 1e5) - 1);
  },
});

const FOUR = ['price', 'units', 'variable', 'outlay'] as const;
const NAMED = { price: 'Selling price', units: 'Units sold', variable: 'Variable cost per unit', outlay: 'Outlay' } as const;
const dangerSay = (f: (typeof FOUR)[number], x: number) => `${NAMED[f]}, with a margin of ${p2(x)}`;
const danger = computedTextTemplate({
  id: 'V11.factor-that-can-end-the-project',
  conceptId: 'c7',
  difficulty: 'complex',
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const want = rng.pick(FOUR);
    for (let i = 0; i < 60; i++) {
      const v = pickValues(rng);
      if (!sensible(v)) continue;
      const p = planOf(v);
      const m = FOUR.map((f) => marginOf(p, f));
      // How far each factor may go: beyond its margin for one of them only.
      const likely = FOUR.map((f, k) => (f === want ? Math.ceil(at(m, k) * rng.pick([1.1, 1.2, 1.3])) : Math.floor(at(m, k) * rng.pick([0.4, 0.55, 0.7]))));
      const w = FOUR.indexOf(want);
      if (at(m, w) > 40 || likely.some((x) => x < 1) || at(likely, w) - at(m, w) < 0.4 || new Set(likely).size < 3) continue;
      const biggest = likely.indexOf(Math.max(...likely));
      const others = [0, 1, 2, 3].filter((k) => k !== w);
      const mainOne = want === 'price' ? (biggest !== w ? biggest : at(others, 0)) : 0;
      const errors = others.map((k) => ({
        ...err(dangerSay(at(FOUR, k), at(m, k)), k === 0 ? 'Took the smallest margin.' : k === biggest ? 'Took the largest possible change.' : 'Did not compare the change with the margin.', `This factor may move by up to ${at(likely, k)}%, and it takes ${p2(at(m, k))} to end the NPV.`),
        ...(k === mainOne ? { key: true as const } : {}),
      }));
      return {
        text: `The first table shows a project of ${g.firm} to make ${g.many}. The second one shows how far each factor might move against the firm. Which factor **alone** could bring the NPV below nil?`,
        tables: [valuesTable(v), table(['Factor', 'Change that is thought possible'], FOUR.map((f, k) => [NAMED[f], `${WAY[f].move} of up to ${at(likely, k)}%`]))],
        conventions: ['Each factor changes by the same share in every year. Tax is left out.'],
        hints: ['Find the margin of each factor.', 'Then set it beside the change that is thought possible.'],
        working: FOUR.map((f, k) => ({ title: NAMED[f], text: `${lakh(v.npv)} ÷ ${lakh(valueBehind(p, f))} = ${p2(at(m, k))}; possible: ${at(likely, k)}%` })),
        explanation: `${dangerSay(want, at(m, w))}, since a ${WAY[want].move} of up to ${at(likely, w)}% is possible. ${want === 'price' ? 'Here the factor with the smallest margin is also the danger.' : 'The price has the smallest margin, but it is not expected to move that far.'} A ranking by margins alone does not say what is likely.`,
        correct: dangerSay(want, at(m, w)),
        errors,
      };
    }
    return null;
  }, 20),
  check(q) {
    const p = planOf(readValues(q));
    const f = FOUR.filter((x, k) => Number(/(\d+)%/.exec(rowsOf(q, 1)[k]?.[1] ?? '')?.[1]) > marginOf(p, x as Factor));
    return f.length === 1 ? dangerSay(at(f, 0), marginOf(p, at(f, 0))) : '';
  },
});

export const caseTemplates: Template[] = [taxedPrice, taxedOutlay, taxRoom, caseNpv, averageRoom, together, moreUnits, danger].map((t) => twoMarks(t as Template));
