/** V11 figure templates: the margin of one factor (c1), critical values and ranking (c2), rate, life and delay (c3). */
import { annuityFactor } from '@/engine/finance/investment';
import { margin, marginOf, planNpv, valueBehind, workingCapitalMargin, type Factor } from '@/engine/investment/sensitivity';
import { interpolatedRate, pvFactor } from '@/engine/finance/investment';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { computedTextTemplate, count, err, figureTemplate, grab, percents } from '../C/costing.shared';
import { PERCENT } from '../shared/objective';
import {
  LABEL, LAKHS, PAISE, WAY, asPlan, at, dec, factorNote, keyed, lakh, lakhs, least, patiently, pickGoods, pickUnitPlan, pickValues, planOf, readStory, readValues, rowsOf, sensible, story, tidy, twoMarks, valuesTable,
} from './V11.shared';

const p2 = (x: number) => `${dec(x)}%`;
const FREE = 'Each factor changes by the same share in every year, and nothing else moves. Tax is left out.';

// ---------------------------------------------------------------- c1

const oneItem = figureTemplate({
  id: 'V11.margin-of-one-factor',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const v = pickValues(rng);
    if (!sensible(v)) return null;
    const f = rng.pick(['price', 'variable', 'fixed', 'outlay'] as const);
    const key = ({ price: 'sales', variable: 'variable', fixed: 'fixed', outlay: 'outlay' } as const)[f];
    const answer = margin(v.npv, v[key]);
    if (answer > 60) return null;
    const w = WAY[f];
    return {
      text: `The table shows a project of ${g.firm} to make ${g.many}. By how many per cent may the **${w.name}** ${w.move} before the NPV is nil?`,
      tables: [valuesTable(v)],
      conventions: [FREE],
      hints: [`Which line of the table moves when the ${w.name} ${f === 'fixed' ? 'move' : 'moves'}?`, 'How large a part of this line is the NPV?'],
      working: [{ title: 'Line that moves', text: `${LABEL[key]}: ${lakh(v[key])}` }, { title: 'Margin', text: `${lakh(v.npv)} ÷ ${lakh(v[key])} = ${p2(answer)}` }],
      explanation: `The ${w.name} may ${w.move} by ${p2(answer)}. A change of this size moves the present value of the ${w.sum} by ${lakh(v.npv)}, and the whole NPV is gone.`,
      answer,
      errors: keyed(rng, [
        f === 'outlay' ? err(margin(v.npv, v.sales), 'Divided by the sales receipts.', 'The NPV has to be set against the line that moves, here the outlay.') : err(margin(v.npv, v.outlay), 'Divided by the outlay.', `The NPV has to be set against the line that moves: ${LABEL[key].toLowerCase()}.`),
        err(margin(v.npv, f === 'price' ? v.sales - v.npv : v[key] + v.npv), 'Divided by the changed figure.', 'The change is measured against the figure of the plan.'),
        err(margin(v.npv, v.outlay + v.npv), 'Divided by the present value of the yearly net cash.', `Only the ${w.name} ${f === 'fixed' ? 'move' : 'moves'}. The other lines stay as planned.`),
        err(margin(v.npv, v.sales - v.variable), 'Divided by contribution.', `Contribution moves with the units sold, not with the ${w.name} alone.`),
        err(margin(v.npv, v.variable + v.fixed), 'Divided by all running costs.', 'Only one line moves.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.05), 2),
    };
  }, 40),
  check(q) {
    const f = (Object.keys(WAY) as Factor[]).find((k) => q.prompt.text.includes(`**${WAY[k].name}**`)) as Factor;
    return marginOf(planOf(readValues(q)), f);
  },
});

const netCash = figureTemplate({
  id: 'V11.margin-of-the-yearly-net-cash-flow',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct] = [rng.int(4, 8), rng.pick([8, 10, 12, 15])];
    const A = annuityFactor(ratePct, years, 3);
    const [cash, outlay] = [rng.int(20, 90), rng.step(50, 400, 5)];
    const pv = tidy(cash * A);
    const npv = tidy(pv - outlay);
    if (npv < 0.05 * outlay || npv > 0.45 * outlay) return null;
    const answer = margin(npv, pv);
    return {
      text: `A line of ${g.firm} for ${g.many} costs ${lakh(outlay)} and brings a net cash flow of ${lakh(cash)} a year for ${years} years. By how many per cent may the **yearly net cash flow** fall short of the plan before the NPV is nil?`,
      conventions: [factorNote({ years, ratePct, factor: A }), 'The cash flow falls short by the same share in every year. Tax is left out.'],
      hints: ['Which present value moves with the yearly net cash flow?', 'How large a part of it is the NPV?'],
      working: [
        { title: 'Present value of the net cash', text: `${lakh(cash)} × ${dec(A, 3)} = ${lakh(pv)}` },
        { title: 'NPV', text: `${lakh(pv)} − ${lakh(outlay)} = ${lakh(npv)}` },
        { title: 'Margin', text: `${lakh(npv)} ÷ ${lakh(pv)} = ${p2(answer)}` },
      ],
      explanation: `The yearly net cash flow may fall short by ${p2(answer)}. Then it is worth just the outlay of ${lakh(outlay)}. The margin of the outlay is wider, ${p2(margin(npv, outlay))}, since the outlay is the smaller of the two sums.`,
      answer,
      errors: keyed(rng, [
        err(margin(npv, outlay), 'Set the NPV against the outlay.', 'The outlay stays as planned. The net cash is what moves.'),
        err(margin(npv, cash * years), 'Added up the years without discounting.', 'The NPV is money of today, so the net cash must be too.'),
        err(margin(outlay, pv), 'Gave the part of the cash flow that is needed.', 'The question asks what may be lost.'),
        err(margin(npv, pv + outlay), 'Set the NPV against cash flows and outlay together.', 'Only the net cash moves.'),
        err(margin(cash * years - outlay, cash * years), 'Worked without discounting.', `Use the factor of ${dec(A, 3)}, not the ${years} years.`),
      ], 3),
    };
  }, 80),
  check(q) {
    const [outlay = NaN, cash = NaN] = lakhs(q);
    const factor = Number(/is worth ₹ ([\d.]+) today/.exec(q.conventions[0] ?? '')?.[1]);
    return marginOf({ outlay, sales: cash, variable: 0, fixed: 0, annuity: factor }, 'price');
  },
});

const afterChange = figureTemplate({
  id: 'V11.npv-after-one-change',
  conceptId: 'c1',
  difficulty: 'easy',
  format: LAKHS,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const v = pickValues(rng);
    if (!sensible(v)) return null;
    const f = rng.pick(['price', 'units', 'variable'] as const);
    const [good, by] = [rng.pick([true, false]), rng.pick([2, 3, 4, 5, 6, 8, 10])];
    const sum = { price: v.sales, units: v.sales - v.variable, variable: v.variable }[f];
    const change = tidy((sum * by) / 100);
    const answer = tidy(good ? v.npv + change : v.npv - change);
    if (answer < 2 || Math.abs(sum - v.variable) < 10 && f !== 'variable') return null;
    const goesUp = good === (f !== 'variable');
    const wrong = f === 'variable' ? v.sales : v.variable;
    const sign = good ? 1 : -1;
    return {
      text: `The table shows a project of ${g.firm} to make ${g.many}. What will the NPV be if the **${WAY[f].name}** ${goesUp ? 'rises' : 'falls'} by ${by}% in every year?`,
      tables: [valuesTable(v)],
      conventions: ['Nothing else changes. Tax is left out.'],
      hints: ['Which lines of the table move, and by how much?', 'Does the change help or hurt?'],
      working: [{ title: 'What moves', text: `${WAY[f].sum}: ${lakh(sum)} × ${by}% = ${lakh(change)}` }, { title: 'New NPV', text: `${lakh(v.npv)} ${good ? '+' : '−'} ${lakh(change)} = ${lakh(answer)}` }],
      explanation: `The NPV becomes ${lakh(answer)}. ${f === 'units' ? 'With other units, sales receipts and variable costs move together. So the change is measured on contribution.' : `Only the ${WAY[f].sum} move.`}`,
      answer,
      errors: keyed(rng, [
        f === 'units' ? err(tidy(v.npv + (sign * v.sales * by) / 100), 'Let the units move the sales receipts only.', 'Fewer units also need less material, and more units need more.') : err(tidy(v.npv + (sign * (v.sales - v.variable) * by) / 100), 'Changed the contribution.', `Contribution as a whole moves with the units. Here only the ${WAY[f].name} moves.`),
        err(tidy(v.npv * (1 + (sign * by) / 100)), 'Changed the NPV itself by the percentage.', 'The NPV is what is left over. It moves by a much larger share.'),
        err(tidy(v.npv - (sign * sum * by) / 100), 'Moved the NPV the wrong way.', `This change ${good ? 'helps' : 'hurts'} the project.`),
        err(tidy(v.npv + (sign * (v.npv + v.outlay) * by) / 100), 'Changed the present value of the net cash.', 'Not every line of the table moves.'),
        err(tidy(v.npv + (sign * wrong * by) / 100), `Took the line of the ${f === 'variable' ? 'sales receipts' : 'variable costs'}.`, `The change concerns the ${WAY[f].sum}.`),
      ].filter((e) => e.value > 0), 2),
    };
  }, 60),
  check(q) {
    const f = (['price', 'units', 'variable'] as const).find((k) => q.prompt.text.includes(`**${WAY[k].name}**`)) as Factor;
    const by = at(percents(q), 0) * (q.prompt.text.includes('** rises by') ? 1 : -1);
    return planNpv(planOf(readValues(q)), { [f]: by });
  },
});

// ---------------------------------------------------------------- c2

const critical = figureTemplate({
  id: 'V11.unit-figure-at-which-npv-is-nil',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PAISE,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const v = pickValues(rng);
    if (!sensible(v)) return null;
    const isPrice = rng.pick([true, false]);
    const price = rng.step(g.price[0], g.price[1], 10);
    const each = isPrice ? price : tidy((price * v.variable) / v.sales);
    if (!Number.isInteger(each)) return null;
    const sum = isPrice ? v.sales : v.variable;
    const share = v.npv / sum;
    const answer = each * (isPrice ? 1 - share : 1 + share);
    const name = isPrice ? 'selling price' : 'variable cost';
    return {
      text: `The table shows a project of ${g.firm}. It rests on a ${name} of ₹ ${each} for each ${g.one}. At which ${name} is the NPV nil?`,
      tables: [valuesTable(v)],
      conventions: [FREE],
      hints: ['By which share may this figure change?', `Then apply this share to ₹ ${each}. Which way does it hurt?`],
      working: [{ title: 'Margin', text: `${lakh(v.npv)} ÷ ${lakh(sum)} = ${p2(share * 100)}` }, { title: 'Switching value', text: `₹ ${each} × (1 ${isPrice ? '−' : '+'} ${dec(share, 4)}) = ${PAISE.text(answer)}` }],
      explanation: `At ${PAISE.text(answer)} the project just earns the cost of capital. This is the **switching value**: ${isPrice ? 'at a lower price' : 'at a higher cost'} the decision changes from yes to no.`,
      answer,
      errors: keyed(rng, [
        err(each * (isPrice ? 1 + share : 1 - share), 'Went the wrong way.', `A ${isPrice ? 'higher price' : 'lower cost'} makes the project better, not worse.`),
        err(each * (isPrice ? 1 - v.npv / v.outlay : 1 + v.npv / v.outlay), 'Took the NPV as a share of the outlay.', `It has to be a share of the ${isPrice ? 'sales receipts' : 'variable costs'}.`),
        err(each * (isPrice ? 1 - v.npv / (v.sales - v.variable) : 1 + v.npv / v.sales), isPrice ? 'Took the NPV as a share of contribution.' : 'Took the NPV as a share of the sales receipts.', isPrice ? 'Contribution moves with the units, not with the price alone.' : 'The cost per unit moves the variable costs.'),
        err(each * (isPrice ? 1 - v.npv / v.variable : 1 + v.npv / (v.sales - v.variable)), isPrice ? 'Took the NPV as a share of the variable costs.' : 'Took the NPV as a share of contribution.', `Use the line that moves with the ${name}.`),
        err(each * (isPrice ? 1 - v.npv / (v.sales + v.outlay) : 1 + v.npv / (v.variable + v.outlay)), 'Added the outlay to the line that moves.', 'The outlay stays as planned.'),
        err(each * (isPrice ? 1 - v.npv / (v.sales + v.variable) : 1 + v.npv / (v.variable + v.fixed)), isPrice ? 'Added the variable costs to the receipts.' : 'Took all running costs together.', `Only the ${isPrice ? 'sales receipts move with the price' : 'variable costs move with the cost per unit'}.`),
      ], 2),
    };
  }, 80),
  check(q) {
    const each = grab(q, /of ₹ (\d+) for each/);
    const p = planOf(readValues(q));
    return q.prompt.text.includes('a selling price of') ? each * (1 - marginOf(p, 'price') / 100) : each * (1 + marginOf(p, 'variable') / 100);
  },
});

const RANKED = ['units', 'variable', 'fixed', 'outlay'] as const;
const NAMED = { units: 'Units sold', variable: 'Variable cost per unit', fixed: 'Fixed costs', outlay: 'Outlay' } as const;
const sayMargin = (f: (typeof RANKED)[number], x: number) => `${NAMED[f]}: a ${WAY[f].move} of ${p2(x)}`;
const ranking = computedTextTemplate({
  id: 'V11.factor-to-watch-when-the-price-is-fixed',
  conceptId: 'c2',
  difficulty: 'medium',
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const want = rng.pick(['units', 'variable'] as const);
    for (let i = 0; i < 80; i++) {
      const v = pickValues(rng);
      if (!sensible(v)) continue;
      const p = planOf(v);
      const top = least(RANKED, (f) => marginOf(p, f));
      const sorted = RANKED.map((f) => valueBehind(p, f)).sort((a, b) => b - a);
      if (top !== want || at(sorted, 0) < 1.08 * at(sorted, 1)) continue;
      const others = [...RANKED].filter((f) => f !== top).sort((a, b) => marginOf(p, a) - marginOf(p, b));
      const errors = [
        err(sayMargin(at(others, 0), marginOf(p, at(others, 0))), 'Named the runner-up.', `The smallest margin is that of: ${NAMED[top].toLowerCase()}.`),
        err(sayMargin(at(others, 2), marginOf(p, at(others, 2))), 'Took the largest margin for the largest danger.', 'A large margin means that much can go wrong before the NPV is gone.'),
        top === 'units' ? err(sayMargin('units', margin(v.npv, v.sales)), 'Set the NPV against the sales receipts.', 'With fewer units, variable costs fall too. Use contribution.') : err(sayMargin('units', margin(v.npv, v.sales)), 'Set the units against the sales receipts.', 'With fewer units, variable costs fall too. Use contribution.'),
      ];
      return {
        text: `The table shows a project of ${g.firm} to make ${g.many}. A contract fixes the selling price for all years. To which of the other factors does the NPV react **most**, and which change brings it to nil?`,
        tables: [valuesTable(v, false)],
        conventions: [FREE],
        hints: ['Find the NPV first.', 'A smaller margin means a stronger reaction. Which line moves with the units?'],
        working: [{ title: 'NPV', text: `${v.sales} − ${v.variable} − ${v.fixed} − ${v.outlay} = ${v.npv}, in ₹ lakh` }, ...RANKED.map((f) => ({ title: NAMED[f], text: `${v.npv} ÷ ${valueBehind(p, f)} = ${p2(marginOf(p, f))}` }))],
        explanation: `${sayMargin(top, marginOf(p, top))}. The largest sum of money has the smallest margin. For the units this sum is contribution.`,
        correct: sayMargin(top, marginOf(p, top)),
        errors: errors.map((e, k) => (k === (top === 'units' ? 2 : 0) ? { ...e, key: true as const } : e)),
      };
    }
    return null;
  }),
  check(q) {
    const p = planOf(readValues(q));
    const top = least(RANKED, (f) => marginOf(p, f));
    return sayMargin(top, marginOf(p, top));
  },
});

const lowestPrice = figureTemplate({
  id: 'V11.lowest-price-that-still-pays',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const u = pickUnitPlan(rng);
    if (u === null) return null;
    const back = u.outlay / u.factor;
    const per = (x: number) => (x * 1_00_000) / u.units;
    const answer = u.cost + per(back + u.fixed);
    return {
      text: `${story(u)} What is the lowest selling price at which the project still pays?`,
      conventions: [factorNote(u), 'The price is the same in all years. Tax is left out.'],
      hints: ['Which yearly cash flow just brings back the outlay with its cost of capital?', 'The yearly sales receipts must cover this and all running costs.'],
      working: [
        { title: 'Yearly cash needed for the outlay', text: `${lakh(u.outlay)} ÷ ${dec(u.factor, 3)} = ${lakh(back)}` },
        { title: 'With fixed costs', text: `${lakh(back)} + ${lakh(u.fixed)} = ${lakh(back + u.fixed)}, or ${PAISE.text(per(back + u.fixed))} a unit` },
        { title: 'Lowest price', text: `₹ ${u.cost} + ${PAISE.text(per(back + u.fixed))} = ${PAISE.text(answer)}` },
      ],
      explanation: `The lowest price is ${PAISE.text(answer)}. This is ${p2((100 * (u.price - answer)) / u.price)} below the planned ₹ ${u.price}, the margin of the price.`,
      answer,
      errors: keyed(rng, [
        err(u.cost + per(u.outlay / u.years + u.fixed), 'Shared out the outlay without interest.', `Dividing by ${u.years} years leaves out the cost of capital. Divide by the factor.`),
        err(u.cost + per(back), 'Left out the fixed costs.', `${lakh(u.fixed)} a year has to be covered as well.`),
        err(u.price - per(u.npv), 'Took the whole NPV off one year’s sales.', 'The NPV is spread over all years. Divide it by the factor first.'),
        err(per(back + u.fixed), 'Left out the variable cost.', `Each unit costs ₹ ${u.cost} before anything is left for the rest.`),
        err(u.price + per(u.npv / u.factor), 'Went the wrong way.', 'The project gains at the planned price, so the price may fall.'),
      ], 3),
    };
  }, 80),
  check(q) {
    const s = readStory(q);
    return s.cost + ((s.outlay / s.factor + s.fixed) * 1_00_000) / s.units;
  },
});

const fewerUnits = figureTemplate({
  id: 'V11.fall-in-units-that-ends-the-npv',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const u = pickUnitPlan(rng);
    if (u === null) return null;
    const p = asPlan(u);
    const each = u.price - u.cost;
    const contribution = tidy(p.sales - p.variable);
    const answer = marginOf(p, 'units');
    return {
      text: `${story(u)} By how many per cent may the number of units fall short in every year before the NPV is nil?`,
      conventions: [factorNote(u), 'Price, cost per unit and fixed costs stay as planned. Tax is left out.'],
      hints: ['Find the NPV first.', 'What does the firm lose with each unit that is not sold?'],
      working: [
        { title: 'Contribution', text: `${count(u.units)} × (₹ ${u.price} − ₹ ${u.cost}) = ${lakh(contribution)} a year; present value ${lakh(contribution)} × ${dec(u.factor, 3)} = ${lakh(contribution * u.factor)}` },
        { title: 'NPV', text: `(${lakh(contribution)} − ${lakh(u.fixed)}) × ${dec(u.factor, 3)} − ${lakh(u.outlay)} = ${lakh(u.npv)}` },
        { title: 'Margin', text: `${lakh(u.npv)} ÷ ${lakh(contribution * u.factor)} = ${p2(answer)}` },
      ],
      explanation: `The units may fall by ${p2(answer)}. Each unit that is not sold costs the firm ₹ ${each} and not ₹ ${u.price}, since the variable cost is saved.`,
      answer,
      errors: keyed(rng, [
        err(marginOf(p, 'price'), 'Set the NPV against the sales receipts.', 'That is the margin of the price. With fewer units, variable costs fall too.'),
        err(margin(u.npv, (contribution - u.fixed) * u.factor), 'Let the fixed costs fall as well.', 'They stay the same with fewer units.'),
        err(marginOf(p, 'outlay'), 'Set the NPV against the outlay.', 'The outlay does not move with the units.'),
        err(marginOf(p, 'variable'), 'Set the NPV against the variable costs.', 'Fewer units also bring fewer receipts.'),
        err((100 * u.npv) / contribution, 'Set the NPV against the contribution of one year.', 'The NPV covers all years. So must the contribution.'),
      ], 3),
    };
  }, 80),
  check(q) {
    const s = readStory(q);
    const plan = { outlay: s.outlay, sales: (s.units * s.price) / 1e5, variable: (s.units * s.cost) / 1e5, fixed: s.fixed, annuity: s.factor };
    return marginOf(plan, 'units');
  },
});

const workingCapital = figureTemplate({
  id: 'V11.margin-of-working-capital',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct] = [rng.int(3, 8), rng.pick([8, 10, 12, 15])];
    const [f, A] = [pvFactor(ratePct, years, 3), annuityFactor(ratePct, years, 3)];
    const capital = rng.int(10, 60);
    const machines = rng.step(60, 240, 5);
    const cash = rng.int(20, 90);
    const npv = tidy(cash * A + capital * f - machines - capital);
    const held = capital * (1 - f);
    const answer = workingCapitalMargin(npv, capital, f);
    if (npv < 2 || answer > 90 || answer < 5 || Math.abs(f - 0.5) < 0.03) return null;
    return {
      text: `${g.firm} plans a line for ${g.many}. Machines cost ${lakh(machines)} and are worth nothing at the end. Stocks and customers’ credit tie up another ${lakh(capital)} of working capital from the first day. It is set free in full at the end of year ${years}. The yearly cash flow is ${lakh(cash)} for ${years} years. By how many per cent may the **working capital** exceed the plan before the NPV is nil?`,
      conventions: [`Cost of capital ${ratePct}%. ₹ 1 a year for ${years} years is worth ₹ ${dec(A, 3)} today, and ₹ 1 at the end of year ${years} is worth ₹ ${dec(f, 3)}.`, 'All of the working capital comes back, however much it is. Tax is left out.'],
      hints: ['What does ₹ 1 more of working capital cost the firm in money of today?', 'It is paid now and comes back later.'],
      working: [
        { title: 'NPV', text: `${lakh(cash)} × ${dec(A, 3)} + ${lakh(capital)} × ${dec(f, 3)} − ${lakh(machines)} − ${lakh(capital)} = ${lakh(npv)}` },
        { title: 'Cost of holding the capital', text: `${lakh(capital)} × (1 − ${dec(f, 3)}) = ${lakh(held)}` },
        { title: 'Margin', text: `${lakh(npv)} ÷ ${lakh(held)} = ${p2(answer)}` },
      ],
      explanation: `The working capital may rise by ${p2(answer)}. Each extra rupee comes back at the end, so it costs only 1 − ${dec(f, 3)} = ₹ ${dec(1 - f, 3)} in money of today.`,
      answer,
      errors: keyed(rng, [
        err(margin(npv, capital), 'Forgot that the capital comes back.', `₹ ${dec(f, 3)} of each rupee returns in money of today.`),
        err(margin(npv, capital * f), 'Set the NPV against the capital that comes back.', 'The cost is what is paid less what comes back.'),
        err(margin(npv, capital + machines), 'Set the NPV against all money spent at the start.', 'The machines cost what was planned.'),
        err(margin(npv, machines), 'Set the NPV against the machines.', 'The question is about the working capital.'),
        err(margin(npv + capital * (1 - f), held), 'Left the working capital out of the NPV.', 'Its cost has already been taken off once in the plan.'),
      ], 2),
    };
  }, 200),
  check(q) {
    const [machines = NaN, capital = NaN, cash = NaN] = lakhs(q);
    const [, A, f] = /worth ₹ ([\d.]+) today, and .* worth ₹ ([\d.]+\d)\./.exec(q.conventions[0] ?? '') ?? [];
    return workingCapitalMargin(cash * Number(A) + capital * Number(f) - machines - capital, capital, Number(f));
  },
});

// ---------------------------------------------------------------- c3

const rateRoom = figureTemplate({
  id: 'V11.room-in-the-cost-of-capital',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const k = rng.pick([8, 10, 12, 14]);
    const [low, high] = [k + rng.int(1, 4), k + rng.int(5, 9)];
    const [a, b] = [rng.step(2, 30, 0.5), rng.step(2, 30, 0.5)];
    const irr = interpolatedRate(low, a, high, -b);
    const answer = (100 * (irr - k)) / k;
    return {
      text: `A project of ${g.firm} is judged at a cost of capital of ${k}%. Its NPV is ${lakh(a)} at a rate of ${low}% and ${lakh(-b)} at a rate of ${high}%. By how many **per cent of itself** may the cost of capital rise before the project just breaks even?`,
      conventions: [`Take the NPV as a straight line between ${low}% and ${high}%.`],
      hints: ['At which rate is the NPV nil?', `How far is this rate from ${k}%, measured as a share of ${k}%?`],
      working: [
        { title: 'Rate at which the NPV is nil', text: `${low}% + ${dec(a)} ÷ (${dec(a)} + ${dec(b)}) × ${high - low} ${high - low === 1 ? 'point' : 'points'} = ${p2(irr)}` },
        { title: 'Room', text: `${p2(irr)} − ${k}% = ${dec(irr - k)} points` },
        { title: 'As a share', text: `${dec(irr - k)} ÷ ${k} = ${p2(answer)}` },
      ],
      explanation: `The cost of capital may rise by ${p2(answer)} of itself, from ${k}% to the IRR of ${p2(irr)}. Percentages of this kind can be ranked beside those of price or cost.`,
      answer,
      errors: keyed(rng, [
        err(irr - k, 'Gave the points between the two rates.', `The other factors are measured as a share of the plan. Divide by ${k}.`),
        err(irr, 'Gave the IRR itself.', 'This is the critical rate, not the rise that leads to it.'),
        err((100 * (irr - k)) / irr, 'Measured the rise on the IRR.', `The plan is ${k}%, so this is the base.`),
        err((100 * (low + (b / (a + b)) * (high - low) - k)) / k, 'Interpolated from the wrong end.', `Start at ${low}%, where the NPV is ${lakh(a)}.`),
        err((100 * (high - k)) / k, 'Went on to the rate with a loss.', `At ${high}% the NPV is already below nil.`),
      ], 3),
    };
  }, 30),
  check(q) {
    const [k = NaN, low = NaN, high = NaN] = percents(q);
    const [a = NaN, b = NaN] = lakhs(q);
    return (100 * (interpolatedRate(low, a, high, b) - k)) / k;
  },
});

const lifeRoom = figureTemplate({
  id: 'V11.share-of-the-life-that-may-be-lost',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct] = [rng.int(5, 8), rng.pick([8, 10, 12, 15])];
    const A = Array.from({ length: years }, (_, i) => annuityFactor(ratePct, i + 1, 3));
    const cash = rng.int(20, 90);
    const outlay = rng.step(50, 400, 5);
    const need = outlay / cash;
    const k = A.findIndex((a) => a >= need);
    if (k < 2 || k > years - 1) return null;
    const [before, after] = [at(A, k - 1), at(A, k)];
    const part = (need - before) / (after - before);
    const life = k + part;
    const answer = (100 * (years - life)) / years;
    if (part < 0.06 || part > 0.94 || answer < 4) return null;
    const plainYears = outlay / cash;
    return {
      text: `A line of ${g.firm} for ${g.many} costs ${lakh(outlay)} and brings a net cash flow of ${lakh(cash)} a year. The plan is a life of ${years} years at a cost of capital of ${ratePct}%. By how many per cent may the life fall short before the NPV is nil?`,
      tables: [table(['Life in years', 'Annuity factor'], A.slice(k - 2 < 0 ? 0 : k - 2).map((a, i) => [String((k - 2 < 0 ? 0 : k - 2) + i + 1), dec(a, 3)]), `₹ 1 a year at ${ratePct}%`)],
      conventions: ['Between two whole years, let the factor grow in a straight line. The line is worth nothing when it stops.'],
      hints: ['Which annuity factor makes the present value equal to the outlay?', 'Between which two lives does it lie?'],
      working: [
        { title: 'Factor needed', text: `${lakh(outlay)} ÷ ${lakh(cash)} = ${dec(need, 3)}` },
        { title: 'Life that just pays', text: `${k} + (${dec(need, 3)} − ${dec(before, 3)}) ÷ (${dec(after, 3)} − ${dec(before, 3)}) = ${dec(life)} years` },
        { title: 'Margin', text: `(${years} − ${dec(life)}) ÷ ${years} = ${p2(answer)}` },
      ],
      explanation: `The life may fall short by ${p2(answer)}, to about ${dec(life)} years. This is the discounted payback period seen from the other side.`,
      answer,
      errors: keyed(rng, [
        err((100 * (years - plainYears)) / years, 'Took the payback period without interest.', 'The outlay must come back together with the cost of capital.'),
        err((100 * life) / years, 'Gave the part of the life that is needed.', 'The question asks what may be lost.'),
        err((100 * (years - life)) / life, 'Measured the loss on the shorter life.', `The plan is ${years} years, so this is the base.`),
        err((100 * (cash * at(A, years - 1) - outlay)) / (cash * at(A, years - 1)), 'Gave the margin of the yearly cash flow.', 'The last years weigh less in money of today, so a larger share of the life may be lost.'),
        err((100 * (years - k)) / years, 'Counted whole years only.', `After ${k} years a little is still missing.`),
      ].filter((e) => e.value > 0.5), 3),
    };
  }, 200),
  check(q) {
    const [outlay = NaN, cash = NaN] = lakhs(q);
    const years = grab(q, /life of (\d+) years/);
    const rows = rowsOf(q).map((r) => [Number(r[0]), Number(r[1])] as const);
    const need = outlay / cash;
    const i = rows.findIndex((r) => r[1] >= need);
    const [a, b] = [at(rows, i - 1), at(rows, i)];
    return (100 * (years - (a[0] + (need - a[1]) / (b[1] - a[1])))) / years;
  },
});

const delay = figureTemplate({
  id: 'V11.npv-when-receipts-start-late',
  conceptId: 'c3',
  difficulty: 'medium',
  format: LAKHS,
  build: patiently((rng) => {
    const g = pickGoods(rng);
    const [years, ratePct] = [rng.int(4, 8), rng.pick([8, 10, 12, 15])];
    const [A, late] = [annuityFactor(ratePct, years, 3), rng.pick([1, 1, 2])];
    const f = pvFactor(ratePct, late, 3);
    const cash = rng.int(20, 90);
    const outlay = rng.step(50, 400, 5);
    const npv = tidy(cash * A - outlay);
    const answer = tidy(cash * A * f - outlay);
    if (answer < 2 || npv > 0.6 * outlay) return null;
    const wait = late === 1 ? 'one year' : 'two years';
    return {
      text: `${g.firm} pays ${lakh(outlay)} today for a line for ${g.many}. The plan is a net cash flow of ${lakh(cash)} at the end of each of the next ${years} years. What is the NPV if the permit comes ${wait} late, so that **all cash flows arrive ${wait} later**, while the outlay is paid today as planned?`,
      conventions: [`Cost of capital ${ratePct}%. ₹ 1 a year for ${years} years is worth ₹ ${dec(A, 3)} today, and ₹ 1 after ${late} ${late === 1 ? 'year' : 'years'} is worth ₹ ${dec(f, 3)}.`, 'The line still runs for the full number of years.'],
      hints: ['What is the present value of the cash flows without a delay?', `The whole block moves by ${wait}. Does the outlay move too?`],
      working: [
        { title: 'Present value as planned', text: `${lakh(cash)} × ${dec(A, 3)} = ${lakh(cash * A)}` },
        { title: 'After the delay', text: `${lakh(cash * A)} × ${dec(f, 3)} = ${lakh(cash * A * f)}` },
        { title: 'NPV', text: `${lakh(cash * A * f)} − ${lakh(outlay)} = ${lakh(answer)}` },
      ],
      explanation: `The NPV falls from ${lakh(npv)} to ${lakh(answer)}. No cash is lost, but it comes later while the outlay is already paid. Delays are a factor to test like price or cost.`,
      answer,
      errors: keyed(rng, [
        err(npv * f, 'Moved the outlay as well.', 'It is paid today, whatever happens to the permit.'),
        err(npv, 'Left the NPV as planned.', 'The same rupees are worth less when they come later.'),
        err(npv - cash * late * f, late === 1 ? 'Took off the cash of one year.' : 'Took off the cash of two years.', 'No year is lost. All of them come later.'),
        err(cash * annuityFactor(ratePct, years - late, 3) - outlay, 'Cut the life.', 'The line still runs for the full number of years.'),
        err(cash * A - outlay * f, 'Discounted the outlay in place of the receipts.', 'The outlay is paid today. The receipts come later.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 200),
  check(q) {
    const [outlay = NaN, cash = NaN] = lakhs(q);
    const [, A, f] = /worth ₹ ([\d.]+) today, and .* worth ₹ ([\d.]+\d)\./.exec(q.conventions[0] ?? '') ?? [];
    return cash * Number(A) * Number(f) - outlay;
  },
});

export const marginTemplates: Template[] = [oneItem, netCash, afterChange, critical, ranking, lowestPrice, fewerUnits, workingCapital, rateRoom, lifeRoom, delay].map((t) => twoMarks(t as Template));
