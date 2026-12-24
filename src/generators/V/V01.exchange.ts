/** V01 figure templates: accelerated depreciation (c5), replacement by differences (c6), and loans, grants and a sheet put right (c7). */
import { MACRS, cashOfSale, leftForTax, macrsCharges } from '@/engine/investment/projectFlows';
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  ADD_FACTORS, NEAREST, OTHER_PROFIT, PAY, RATES, RUPEES, TAX_NOW, amounts, at, computedTextTemplate, count, dot, err, factorTableOf, factorText, factorsOf, figureTemplate, grab,
  keyed, levelOf, near, npvVerdict, percents, pickLaunch, pickPlant, rupees, signedErrors, signedRupees, sum, tidy, twoMarks, yearColumn, yearsTable,
} from './V01.shared';

const pct2 = (x: number): string => `${toDecimals(x, 2)}%`;
const percentTable = (ps: readonly number[]): Table => yearsTable([['Percentage of cost', ps.map(pct2)]]);
const HALF = 'The percentages already hold the half year that is allowed for the year of purchase.';
const pickClass = (rng: Rng) => rng.pick([3, 5] as const);

// ---------------------------------------------------------------- c5

const yearCharge = figureTemplate({
  id: 'V01.tax-saved-by-a-fixed-percentage',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const kind = pickClass(rng);
    const ps = MACRS[kind];
    const cost = rng.step(10, 60, 2) * 1_00_000;
    const y = rng.pick([2, 3]);
    const tax = rng.pick([20, 21, 25, 30]);
    const own = at(ps, y - 1);
    const save = (base: number, q: number) => tidy((base * q * tax) / 10_000);
    const answer = near(save(cost, own));
    const before = sum(ps.slice(0, y - 1));
    return {
      text: `The American branch of ${p.firm} buys a ${p.one}. In rupees, it costs ${rupees(cost)}, and it should be worth ${rupees(cost / 10)} when it is given up. For tax, it falls in the ${kind}-year class of the accelerated system (MACRS), with the percentages in the table. The tax rate is ${tax}%. How much tax does depreciation save in year ${y}?`,
      tables: [percentTable(ps)],
      conventions: [HALF, OTHER_PROFIT, NEAREST],
      hints: ['In this system each percentage is taken of the same base.', 'What does the system do with the value at the end?'],
      working: [
        { title: `Depreciation of year ${y}`, text: `${rupees(cost)} × ${pct2(own)} = ${rupees(near((cost * own) / 100))}` },
        { title: 'Tax saved', text: `× ${tax}% = ${rupees(answer)}` },
      ],
      explanation: `The percentages belong to the full cost, year after year. The expected end value of ${rupees(cost / 10)} plays no part, since the system writes off the whole cost.`,
      answer,
      errors: keyed(rng, [
        err(near(save(cost * 0.9, own)), 'Took the end value off the cost first.', 'Under MACRS the end value counts as nil.'),
        err(near(save((cost * (100 - before)) / 100, own)), 'Applied the percentage to what was left of the cost.', 'The table is made for the full cost. The falling value is built into it.'),
        err(near(save(cost, 100 / kind)), `Spread the cost evenly over ${kind} years.`, 'The class gives the name, and the table gives the charge.'),
        err(near(save(cost, at(ps, y - 2))), 'Read the line above.', `Year ${y} has its own percentage.`),
        err(near(save(cost, before + own)), 'Added up the charges so far.', 'The question asks for one year.'),
      ], 3),
    };
  },
  check: (q) => near((at(amounts(q), 0) * yearPercents(q)[grab(q, /save in year (\d)/) - 1]! * at(percents(q), 0)) / 10_000),
});
function yearPercents(q: Parameters<typeof yearColumn>[0]): number[] {
  return yearColumn(q, 'Percentage of cost');
}

const soldEarly = figureTemplate({
  id: 'V01.sale-before-the-table-ends',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const ps = MACRS[5];
    const cost = rng.step(10, 60, 2) * 1_00_000;
    const y = rng.pick([3, 4]);
    const tax = rng.pick([20, 21, 25, 30]);
    const left = tidy(leftForTax(cost, macrsCharges(cost, ps, y)));
    const full = tidy((cost * (100 - sum(ps.slice(0, y)))) / 100);
    const price = Math.round((cost * rng.pick([0.1, 0.15, 0.45, 0.5, 0.55])) / 10_000) * 10_000;
    if (Math.abs(price - left) < 0.05 * cost) return null;
    const sale = (value: number) => near(cashOfSale(price, value, tax));
    const answer = sale(left);
    const gain = price > left;
    return {
      text: `The American branch of ${p.firm} bought a ${p.one} for ${rupees(cost)} and writes it off for tax in the 5-year class of the accelerated system (MACRS). At the end of year ${y} it sells the ${p.one} for ${rupees(price)}. In the year of a sale, only **half** of that year’s percentage is allowed. The tax rate, on profits and on gains, is ${tax}%. What does the firm keep of the sale after tax?`,
      tables: [percentTable(ps)],
      conventions: [HALF, 'The firm has other profits, so a loss on the sale saves tax.', NEAREST],
      hints: ['Add up the percentages used so far, with half of the last one.', 'What is left of the cost is the value for tax.'],
      working: [
        { title: 'Written off', text: `${ps.slice(0, y - 1).map(pct2).join(' + ')} + half of ${pct2(at(ps, y - 1))} = ${pct2(tidy(100 - (100 * left) / cost))}` },
        { title: 'Value for tax', text: `${rupees(cost)} × ${pct2(tidy((100 * left) / cost))} = ${rupees(near(left))}` },
        { title: gain ? 'Gain' : 'Loss', text: `${rupees(price)} against ${rupees(near(left))}: ${rupees(near(Math.abs(price - left)))}, and tax of ${rupees(near((Math.abs(price - left) * tax) / 100))} is ${gain ? 'due' : 'saved'}` },
        { title: 'Kept', text: rupees(answer) },
      ],
      explanation: `The sale brings ${rupees(price)}. As the ${p.one} still counts for ${rupees(near(left))} in the tax books, there is a ${gain ? 'gain, and tax takes a part of it' : 'loss, and it saves tax'}.`,
      answer,
      errors: keyed(rng, [
        err(sale(full), `Took the full percentage of year ${y}.`, 'In the year of sale only half of it is allowed.'),
        err(price, 'Left out the tax.', 'Price and value for tax differ, and the difference is taxed or saves tax.'),
        err(sale(0), 'Taxed the whole price.', 'A part of the cost has not been written off yet.'),
        err(sale((cost * (5 - y)) / 5), 'Reckoned the value for tax by equal amounts.', 'The accelerated system has written off more by now.'),
        err(near(2 * price - answer), gain ? 'Added the tax on the gain.' : 'Took the tax on the loss off.', gain ? 'A gain costs tax.' : 'A loss saves tax.'),
      ], 2),
    };
  },
  check(q) {
    const [cost = NaN, price = NaN] = amounts(q);
    const y = grab(q, /end of year (\d)/);
    const ps = yearPercents(q);
    // Half of this year's percentage and all later ones are still to come.
    const open = at(ps, y - 1) / 2 + sum(ps.slice(y));
    const t = at(percents(q), 0) / 100;
    return near(price * (1 - t) + (cost * open * t) / 100);
  },
});

const speed = figureTemplate({
  id: 'V01.what-faster-depreciation-is-worth',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 4);
    const ps = MACRS[3];
    const cost = rng.step(20, 90, 2) * 1_00_000;
    const tax = rng.pick([20, 25, 30, 35]);
    const worth = (qs: readonly number[], g: readonly number[] = f, t = tax) => (cost * t * dot(qs, g)) / 10_000;
    const even = [25, 25, 25, 25];
    const answer = near(worth(ps) - worth(even));
    const early = [1, ...f.slice(0, 3)];
    return {
      text: `${p.firm} has a branch abroad that buys a ${p.one} for ${rupees(cost)}. Tax law there lets the branch choose. It may write the cost off by the accelerated percentages in the table (MACRS, 3-year class), or by equal amounts over the same 4 years. The tax rate is ${tax}%. By how much do the accelerated percentages raise the net present value?`,
      tables: [yearsTable([['Percentage of cost', ps.map(pct2)], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [TAX_NOW, OTHER_PROFIT, 'The value at the end is nil.', ADD_FACTORS, NEAREST],
      hints: ['The total written off is the same. Only its dates differ.', `Tax saved is ${tax}% of each year’s depreciation.`],
      working: [
        { title: 'Accelerated: percentages × factors', text: `${ps.map((x, i) => `${toDecimals(x, 2)} × ${factorText(at(f, i))}`).join(' + ')} = ${toDecimals(dot(ps, f), 3)}% of cost` },
        { title: 'Equal amounts', text: `25 × ${factorText(sum(f))} = ${toDecimals(25 * sum(f), 3)}% of cost` },
        { title: 'Gain', text: `${rupees(cost)} × ${toDecimals(dot(ps, f) - 25 * sum(f), 3)}% × ${tax}% = ${rupees(answer)}` },
      ],
      explanation: `In both cases the branch saves ${rupees((cost * tax) / 100)} of tax in all. With the accelerated percentages it saves it sooner, and that is worth ${rupees(answer)} today.`,
      answer,
      errors: keyed(rng, [
        err(near((worth(ps) - worth(even)) * (100 / tax)), 'Compared the depreciation and not the tax saved.', `Depreciation saves only ${tax}% of its amount in cash.`),
        err(near(worth(ps, [at(f, 0), 0, 0, 0]) - worth(even, [at(f, 0), 0, 0, 0])), 'Compared year 1 only.', 'In year 2 the accelerated charge is higher too, and later it is lower.'),
        err(near((worth(ps) - worth(even)) * (1 - tax / 100)), 'Taxed the tax saved once more.', 'Less tax is cash in hand, and no tax falls on it.'),
        err(near(worth(ps, early) - worth(even, early)), 'Used each factor one year early.', 'The tax for a year is saved at its end.'),
        err(near(worth([at(ps, 0) - 25, at(ps, 1) - 25, 0, 0])), 'Counted the years with the higher charge only.', 'In years 3 and 4 the accelerated system saves less tax.'),
        err(near((worth(ps) - worth(even)) * (100 / tax - 1)), `Took ${100 - tax}% of the difference in depreciation.`, `The tax saved is ${tax}% of it.`),
      ], 2),
    };
  },
  check(q) {
    const [ps, f] = [yearPercents(q), yearColumn(q, 'Factor')];
    return near((at(amounts(q), 0) * at(percents(q), 0) * sum(ps.map((x, i) => (x - 25) * at(f, i)))) / 10_000);
  },
});

// ---------------------------------------------------------------- c6

const moreOutput = figureTemplate({
  id: 'V01.new-machine-that-also-makes-more',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const u1 = rng.step(20_000, 40_000, 2000);
    const u2 = u1 + rng.step(4_000, 12_000, 2000);
    const price = rng.pick([80, 90, 100, 120]);
    const v1 = price - rng.step(20, 35, 5);
    const v2 = v1 - rng.pick([4, 5, 6, 8]);
    const care = rng.step(20_000, 80_000, 10_000);
    const [d1, d2] = [rng.step(40_000, 90_000, 10_000), rng.step(1_50_000, 3_00_000, 10_000)];
    const tax = rng.pick([25, 30, 40]);
    const [c1, c2] = [u1 * (price - v1), u2 * (price - v2)];
    const extra = c2 - c1 - care;
    const after = (x: number, d: number) => tidy((x * (100 - tax) + d * tax) / 100);
    const answer = after(extra, d2 - d1);
    return {
      text: `${p.firm} thinks of replacing its ${p.one}. The old one makes ${count(u1)} units a year at a variable cost of ${rupees(v1)} a unit. A new one would make ${count(u2)} units at ${rupees(v2)} a unit. All units can be sold at ${rupees(price)}. The new one needs ${rupees(care)} a year more for upkeep. Depreciation for tax would rise from ${rupees(d1)} to ${rupees(d2)} a year. The tax rate is ${tax}%. What extra cash flow, after tax, does the new ${p.one} bring in a year?`,
      conventions: [OTHER_PROFIT],
      hints: ['Work out the contribution of a year with each machine.', 'Extra depreciation is no payment, but it saves tax.'],
      working: [
        { title: 'Contribution, old and new', text: `${count(u1)} × ${rupees(price - v1)} = ${rupees(c1)}; ${count(u2)} × ${rupees(price - v2)} = ${rupees(c2)}` },
        { title: 'Extra cash before tax', text: `${rupees(c2)} − ${rupees(c1)} − ${rupees(care)} = ${rupees(extra)}` },
        { title: 'Tax', text: `${tax}% of (${rupees(extra)} − ${rupees(d2 - d1)}) = ${rupees(tidy(((extra - d2 + d1) * tax) / 100))}` },
        { title: 'Extra cash flow', text: `${rupees(extra)} − ${rupees(tidy(((extra - d2 + d1) * tax) / 100))} = ${rupees(answer)}` },
      ],
      explanation: `The new machine gains in two ways: on every old unit it saves ${rupees(v1 - v2)}, and on ${count(u2 - u1)} new units it earns ${rupees(price - v2)}.`,
      answer,
      errors: keyed(rng, [
        err(after(u1 * (v1 - v2) - care, d2 - d1), 'Left out the extra units.', 'They can be sold, and they earn a contribution.'),
        err(after(u2 * (v1 - v2) - care, d2 - d1), 'Counted only the lower cost, on all units.', `On the ${count(u2 - u1)} extra units the firm earns the full contribution.`),
        err(after(extra, d2), 'Took the whole depreciation of the new machine.', 'The charge on the old one ends, so only the difference is extra.'),
        err(after(extra, 0), 'Left out the tax saved by depreciation.', 'The extra charge lowers the tax.'),
        err(tidy(((extra - d2 + d1) * (100 - tax)) / 100), 'Stopped at the extra profit after tax.', 'Depreciation is no payment. Add it back.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [v1 = NaN, v2 = NaN, price = NaN, care = NaN, d1 = NaN, d2 = NaN] = amounts(q);
    const [u1, u2] = [grab(q, /makes ([\d,]+) units/), grab(q, /would make ([\d,]+) units/)];
    const t = at(percents(q), 0) / 100;
    return tidy((u1 * (v1 - v2) + (u2 - u1) * (price - v2) - care) * (1 - t) + (d2 - d1) * t);
  },
});

const lastDay = figureTemplate({
  id: 'V01.last-day-of-a-replacement',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const years = rng.pick([3, 4, 5]);
    const tax = rng.pick([20, 25, 30]);
    const s2 = rng.step(3_00_000, 6_00_000, 20_000);
    const b2 = rng.step(1_00_000, s2 - 80_000, 20_000);
    const s1 = rng.step(60_000, 1_60_000, 20_000);
    const wc = rng.step(40_000, 1_20_000, 10_000);
    const [cash2, cash1] = [tidy(cashOfSale(s2, b2, tax)), tidy(cashOfSale(s1, 0, tax))];
    const answer = cash2 - cash1 + wc;
    return {
      text: `${p.firm} has the choice between keeping its old ${p.one} for ${years} more years and buying a new one today. After ${years} years, the old one could be sold for ${rupees(s1)} and would be fully written off for tax. The new one could be sold for ${rupees(s2)}, with a value for tax of ${rupees(b2)}. The new one also ties up ${rupees(wc)} more in spare parts, which is recovered at the end. Gains are taxed at ${tax}%. Which extra cash belongs to the last day of the replacement?`,
      conventions: ['The extra cash flow of the last year from running the machine is worked out apart and is not asked here.'],
      hints: ['What would the firm have on that day without the replacement?'],
      working: [
        { title: 'New machine, after tax', text: `${rupees(s2)} − ${tax}% of ${rupees(s2 - b2)} = ${rupees(cash2)}` },
        { title: 'Old machine, after tax, now given up', text: `${rupees(s1)} − ${tax}% of ${rupees(s1)} = ${rupees(cash1)}` },
        { title: 'Spare parts released', text: rupees(wc) },
        { title: 'Extra cash', text: `${rupees(cash2)} − ${rupees(cash1)} + ${rupees(wc)} = ${rupees(answer)}` },
      ],
      explanation: `Whoever sells the old machine today cannot sell it again in ${years} years. The ${rupees(cash1)} it would bring then is a cost of the replacement.`,
      answer,
      errors: keyed(rng, [
        err(cash2 + wc, 'Left out the later sale of the old machine.', 'If it is replaced today, this sale never comes.'),
        err(s2 - s1 + wc, 'Left out the tax on both gains.', 'Both sale prices lie above the value for tax.'),
        err(cash2 - cash1, 'Left out the spare parts.', 'The money in them is set free at the end.'),
        err(cash2 - s1 + wc, 'Took the old machine’s price before tax.', 'With a value for tax of nil, its whole price would be a taxed gain.'),
        err(cash2 - cash1 - wc, 'Took the spare parts off.', 'They took cash at the start. At the end it comes back.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [s1 = NaN, s2 = NaN, b2 = NaN, wc = NaN] = amounts(q);
    const t = at(percents(q), 0) / 100;
    return tidy((s2 - s1) * (1 - t) + b2 * t + wc);
  },
});

const overhaul = computedTextTemplate({
  id: 'V01.overhaul-that-falls-away',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 4);
    const price = rng.step(10, 30, 1) * 1_00_000;
    const share = (x: number) => Math.round((price * x) / 10_000) * 10_000;
    const now = share(rng.pick([0.15, 0.2, 0.25]));
    const big = share(rng.pick([0.12, 0.16, 0.2]));
    const [old4, new4] = [share(rng.pick([0.03, 0.05])), share(rng.pick([0.2, 0.25]))];
    const save = share(rng.pick([0.14, 0.17, 0.2, 0.22, 0.24]));
    const a = sum(f);
    const npv = (s: number, h: number, end: number, first = now) => near(first - price + s * a + h * at(f, 1) + end * at(f, 3));
    const answer = npv(save, big, new4 - old4);
    if (Math.abs(answer) < 0.02 * price || Math.abs(answer) > 0.2 * price) return null;
    const errors = signedErrors(rng, answer, [
      err(npv(save, 0, new4 - old4), 'Left out the overhaul.', 'With a new machine it is not needed, so its cost is saved.', true),
      err(npv(save, big, new4), 'Left out the later sale of the old machine.', 'Its price in year 4 is given up.'),
      err(npv(save, big, new4 - old4, 0), 'Left out today’s sale of the old machine.', 'It pays a part of the new one.'),
      err(npv(save, -big, new4 - old4), 'Charged the overhaul to the new machine.', 'It is the old machine that would need it.'),
      err(near(now - price + save * a + big + (new4 - old4) * at(f, 3)), 'Did not discount the overhaul.', 'It would be paid at the end of year 2.'),
    ], npvVerdict, { mistake: 'Took the direction the wrong way round.', why: 'NPV is what the replacement saves and brings, less what it costs.' });
    if (errors === null) return null;
    return {
      text: `${p.firm} pays no tax for the next years. It can buy a new ${p.one} for ${rupees(price)} and sell the old one today for ${rupees(now)}. Running costs would fall by ${rupees(save)} a year. If the old ${p.one} is kept, it needs an overhaul for ${rupees(big)} at the end of year 2. After 4 years the work ends. The old one would then bring ${rupees(old4)}, the new one ${rupees(new4)}. The management asks whether to accept the plan to replace. What do you advise?`,
      tables: [factorTableOf(k, 4)],
      conventions: [PAY, ADD_FACTORS, NEAREST],
      hints: ['List only what differs between the two futures.', 'Two sums belong to the old machine alone: one is saved, one is given up.'],
      working: [
        { title: 'Net outlay today', text: `${rupees(price)} − ${rupees(now)} = ${rupees(price - now)}` },
        { title: 'Running costs saved', text: `${rupees(save)} × ${factorText(a)} = ${rupees(near(save * a))}` },
        { title: 'Overhaul saved in year 2', text: `${rupees(big)} × ${factorText(at(f, 1))} = ${rupees(near(big * at(f, 1)))}` },
        { title: 'Extra sale value in year 4', text: `(${rupees(new4)} − ${rupees(old4)}) × ${factorText(at(f, 3))} = ${rupees(near((new4 - old4) * at(f, 3)))}` },
        { title: 'Net present value', text: signedRupees(answer) },
      ],
      explanation: `The overhaul is worth ${rupees(near(big * at(f, 1)))} today. ${npv(save, 0, new4 - old4) < 0 && answer > 0 ? 'Without it the replacement would not pay.' : answer < 0 ? 'Even so, the savings do not cover the outlay.' : 'It adds to savings that would do without it.'}`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check(q) {
    const [price = NaN, now = NaN, save = NaN, big = NaN, o4 = NaN, n4 = NaN] = amounts(q);
    const f = yearColumn(q, 'Factor');
    return npvVerdict(near(dot([save, save + big, save, save + n4 - o4], f) - price + now));
  },
});

const leastSaving = figureTemplate({
  id: 'V01.least-saving-for-a-replacement',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const n = rng.pick([4, 5, 6]);
    const a = levelOf(k, n);
    const tax = rng.pick([25, 30, 40]);
    const net = rng.step(8, 24, 1) * 1_00_000;
    const extra = Math.round((net / n) * rng.pick([0.7, 0.8, 0.9]) / 10_000) * 10_000;
    const need = net / a;
    const shield = (extra * tax) / 100;
    const answer = near((need - shield) / (1 - tax / 100));
    return {
      text: `Replacing the ${p.one} of ${p.firm} costs ${rupees(net)} net today, after the sale of the old one. The new one runs for ${n} years and is then worthless, as the old one would be. Depreciation for tax rises by ${rupees(extra)} a year. The tax rate is ${tax}%, the cost of capital is ${k}%, and the annuity factor for ${n} years is ${factorText(a)}. What is the least yearly saving in running costs, **before tax**, that makes the replacement worth while?`,
      conventions: [PAY, OTHER_PROFIT, NEAREST],
      hints: ['Which yearly cash after tax pays back the outlay with interest?', 'A part of it comes from the tax saved by depreciation.'],
      working: [
        { title: 'Cash needed a year, after tax', text: `${rupees(net)} ÷ ${factorText(a)} = ${rupees(near(need))}` },
        { title: 'Tax saved by extra depreciation', text: `${tax}% of ${rupees(extra)} = ${rupees(shield)}` },
        { title: 'Saving needed after tax', text: `${rupees(near(need))} − ${rupees(shield)} = ${rupees(near(need - shield))}` },
        { title: 'Before tax', text: `${rupees(near(need - shield))} ÷ ${toDecimals(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `If the works can save more than ${rupees(answer)} a year, the new machine pays. The manager can now be asked one simple question: is such a saving likely?`,
      answer,
      errors: keyed(rng, [
        err(near(need), 'Gave the cash after tax that is needed.', 'The saving is taxed, and depreciation helps.'),
        err(near(need / (1 - tax / 100)), 'Left out the extra depreciation.', 'It saves tax each year.'),
        err(near(need - shield), 'Gave the saving after tax.', 'The question asks for it before tax.'),
        err(near((need - extra) / (1 - tax / 100)), 'Took off the depreciation and not the tax it saves.', `Only ${tax}% of it is cash.`),
        err(near((net / n - shield) / (1 - tax / 100)), 'Spread the outlay without interest.', `The money costs ${k}% a year.`),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [net = NaN, extra = NaN] = amounts(q);
    const t = at(percents(q), 0) / 100;
    return near((net / grab(q, /years is (\d\.\d+)/) - extra * t) / (1 - t));
  },
});

// ---------------------------------------------------------------- c7

const owners = figureTemplate({
  id: 'V01.cash-left-for-the-owners',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const n = rng.pick([4, 5]);
    const loan = rng.step(4, 12, 1) * n * 1_00_000;
    const i = rng.pick([10, 12]);
    const tax = rng.pick([25, 30]);
    const y = rng.pick([2, 3]);
    const part = loan / n;
    const open = loan - part * (y - 1);
    const interest = (open * i) / 100;
    const after = (x: number) => (x * (100 - tax)) / 100;
    const flow = Math.round((part + interest) * rng.pick([1.4, 1.6, 1.8]) / 50_000) * 50_000;
    const answer = tidy(flow - after(interest) - part);
    return {
      text: `The project of ${c.firm} for ${c.make} brings a cash flow of ${rupees(flow)} after tax in each year, reckoned **without** any loan, as for its net present value. In fact ${rupees(loan)} of the outlay is borrowed at ${i}% a year. The loan is repaid in ${n} equal parts at the end of years 1 to ${n}, together with the interest of the year. The tax rate is ${tax}%, and interest is allowed for tax. How much cash is left for the owners at the end of **year ${y}**?`,
      hints: [`How much of the loan is still open during year ${y}?`, 'The owners pay the interest less the tax it saves, and the repayment in full.'],
      working: [
        { title: `Loan open in year ${y}`, text: `${rupees(loan)} − ${y - 1} × ${rupees(part)} = ${rupees(open)}` },
        { title: 'Interest after tax', text: `${rupees(open)} × ${i}% × ${100 - tax}% = ${rupees(after(interest))}` },
        { title: 'Left', text: `${rupees(flow)} − ${rupees(after(interest))} − ${rupees(part)} = ${rupees(answer)}` },
      ],
      explanation: `For the net present value at the cost of capital, the ${rupees(flow)} is the right figure: the rate already pays the lenders. The ${rupees(answer)} shows what the owners receive. It is discounted at the return that the owners ask for, against the money they put in themselves.`,
      answer,
      errors: keyed(rng, [
        err(tidy(flow - interest - part), 'Left out the tax saved by the interest.', 'The flow was reckoned without a loan, so this saving has to be added.'),
        err(tidy(flow - after((loan * i) / 100) - part), 'Charged interest on the whole loan.', 'A part of it has been repaid by then.'),
        err(tidy(flow - after(interest)), 'Left out the repayment.', 'The owners have to pay it from the project’s cash.'),
        err(tidy(flow - after(interest) - after(part)), 'Let the repayment save tax.', 'Only the interest is allowed for tax.'),
        err(tidy(flow - after(((open - part) * i) / 100) - part), 'Took the loan at the end of the year.', 'Interest runs on what was open during the year.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [flow = NaN, loan = NaN] = amounts(q);
    const [i = NaN, t = NaN] = percents(q);
    const [n, y] = [grab(q, /repaid in (\d) equal/), grab(q, /end of \*\*year (\d)/)];
    return tidy(flow - loan / n - (((loan * (n - y + 1)) / n) * i * (100 - t)) / 10_000);
  },
});

const grant = figureTemplate({
  id: 'V01.grant-toward-the-machine',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const n = rng.pick([4, 5]);
    const [a, f1] = [levelOf(k, n), at(factorsOf(k, 1), 0)];
    const tax = rng.pick([25, 30]);
    const cost = rng.step(20, 60, 5) * 1_00_000;
    const gift = (cost * rng.pick([20, 25, 30])) / 100;
    const shield = (base: number) => (base / n) * (tax / 100) * a;
    const answer = near(cost - gift * f1 - shield(cost - gift));
    return {
      text: `A state pays firms a part of the price of machines that save water. ${p.firm} buys such a ${p.one} for ${rupees(cost)} and receives a grant of ${rupees(gift)} at the end of year 1. For tax, the grant itself is not income, but it is taken off the cost on which depreciation is reckoned. The machine is written off by equal amounts over ${n} years. The tax rate is ${tax}%. At ${k}%, the factor for year 1 is ${factorText(f1)} and the annuity factor for ${n} years is ${factorText(a)}. What does the ${p.one} really cost in money of today, after the grant and the tax saved by depreciation?`,
      conventions: [TAX_NOW, OTHER_PROFIT, NEAREST],
      hints: ['When does the grant come?', `On which sum is depreciation reckoned?`],
      working: [
        { title: 'Grant in money of today', text: `${rupees(gift)} × ${factorText(f1)} = ${rupees(near(gift * f1))}` },
        { title: 'Depreciation a year', text: `(${rupees(cost)} − ${rupees(gift)}) ÷ ${n} = ${rupees((cost - gift) / n)}` },
        { title: 'Tax saved, in money of today', text: `${rupees((cost - gift) / n)} × ${tax}% × ${factorText(a)} = ${rupees(near(shield(cost - gift)))}` },
        { title: 'Net cost', text: `${rupees(cost)} − ${rupees(near(gift * f1))} − ${rupees(near(shield(cost - gift)))} = ${rupees(answer)}` },
      ],
      explanation: `The grant is worth less than its name says: it comes a year late, and it takes away tax savings of ${rupees(near(shield(gift)))} in money of today.`,
      answer,
      errors: keyed(rng, [
        err(near(cost - gift * f1 - shield(cost)), 'Reckoned depreciation on the full price.', 'The grant lowers the cost for tax.'),
        err(near(cost - gift - shield(cost - gift)), 'Did not discount the grant.', 'It comes at the end of year 1.'),
        err(near(cost - gift * f1), 'Left out the tax saved by depreciation.', 'It lowers the real cost each year.'),
        err(near(cost - gift * (1 - tax / 100) * f1 - shield(cost - gift)), 'Taxed the grant.', 'It is not income here. It lowers depreciation instead.'),
        err(near(cost - gift * f1 - (cost - gift) * (tax / 100)), 'Did not discount the tax saved.', `It is spread over ${n} years.`),
      ], 3),
    };
  },
  check(q) {
    const [cost = NaN, gift = NaN] = amounts(q);
    const n = grab(q, /over (\d) years/);
    const save = ((cost - gift) * at(percents(q), 0)) / 100 / n;
    return near(cost - gift * grab(q, /year 1 is (\d\.\d+)/) - save * grab(q, /years is (\d\.\d+)/));
  },
});

const putRight = figureTemplate({
  id: 'V01.wrong-sheet-put-right',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const k = rng.pick(RATES);
    const n = rng.pick([4, 5, 6]);
    const a = levelOf(k, n);
    const study = rng.step(1_00_000, 3_00_000, 20_000);
    const interest = rng.step(50_000, 1_40_000, 10_000);
    const rent = rng.step(40_000, 1_30_000, 10_000);
    if (Math.abs(interest - rent) < 20_000) return null;
    const given = rng.step(60_000, 4_00_000, 5_000);
    const fix = (s: number, i: number, r: number) => near(given + s * study + (i * interest + r * rent) * a);
    const answer = fix(1, 1, -1);
    if (answer < 60_000) return null;
    return {
      text: `A manager of ${c.firm} finds a net present value of ${rupees(given)} at ${k}% for ${c.make}. You check the sheet and find three points. It counts ${rupees(study)} for a market study that was paid last year. From each year’s cash flow it takes off ${rupees(interest)} of interest, after tax, on the loan for the project. It says nothing of a hall that the project would use and that now brings a rent of ${rupees(rent)} a year after tax. The project runs for ${n} years, and the annuity factor is ${factorText(a)}. All else is right. What is the correct net present value?`,
      conventions: ['The market study was put into the sheet as an outlay of today, without any tax effect.', NEAREST],
      hints: ['Two of the three points make the figure too low, one makes it too high.'],
      working: [
        { title: 'Market study', text: `Sunk: add back ${rupees(study)}` },
        { title: 'Interest', text: `Already in the rate of ${k}%: add back ${rupees(interest)} × ${factorText(a)} = ${rupees(near(interest * a))}` },
        { title: 'Rent given up', text: `Take off ${rupees(rent)} × ${factorText(a)} = ${rupees(near(rent * a))}` },
        { title: 'Correct figure', text: rupees(answer) },
      ],
      explanation: `The study is paid with the project or without it. The lenders are paid by the discount rate. The rent stops if the project takes the hall. Together this moves the figure from ${rupees(given)} to ${rupees(answer)}.`,
      answer,
      errors: keyed(rng, [
        err(fix(1, 1, 0), 'Left out the rent.', 'A chance given up is a cost, though no bill comes.'),
        err(fix(1, 0, -1), 'Left the interest in the flows.', 'The discount rate already charges for the loan.'),
        err(fix(0, 1, -1), 'Left the market study in.', 'It is paid, and no choice of today brings it back.'),
        err(fix(1, 1, 1), 'Added the rent.', 'The hall brings no rent once the project uses it.'),
        err(near(given + study + interest - rent), 'Corrected the yearly sums for one year only.', `They run for ${n} years.`),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [given = NaN, study = NaN, interest = NaN, rent = NaN] = amounts(q);
    return near(given + study + (interest - rent) * grab(q, /factor is (\d\.\d+)/));
  },
});

export const exchangeTemplates: Template[] = [yearCharge, soldEarly, speed, moreOutput, lastDay, overhaul, leastSaving, owners, grant, putRight].map((t) => twoMarks(t as Template));
