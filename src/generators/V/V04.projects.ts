/** V04 figure templates on whole projects: tax saved by depreciation (c4), working capital that grows with prices (c5), NPV with a rise for each line, a mixed-up NPV put right (c6), a fixed price and the choice to wait (c7). */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { afterTax, cashInMoney, risen, risingFlows, workingCapitalFlows, worthToday } from '@/engine/investment/inflation';
import type { Template } from '../api';
import {
  END, FROM_NOW, NO_TAX, ROUND, RUPEES, TAX_AT_ONCE, amounts, annuity, at, computedTextTemplate, drawRates, err, f3, factorSheet, factorSum, factorsAt, figureTemplate, grab, near, npvVerdict, pct, percents, pickVenture, rupees,
  signedErrors, signedRupees, sum, tidy, times, twoMarks,
} from './V04.shared';
import { PAISE, keyed } from '../K/K16.shared';

type Q = Pick<McqQuestion, 'prompt'>;
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const factorColumn = (q: Q, rate: number): number[] => {
  const t = q.prompt.tables?.find((x) => x.head.includes(`Factor at ${rate}%`));
  const col = t?.head.indexOf(`Factor at ${rate}%`) ?? -1;
  return (t?.rows ?? []).map((r) => Number(r[col]));
};
const TAXES = [25, 30, 35] as const;

// ---------------------------------------------------------------- c4: depreciation

const annuityTable = (rates: readonly number[], years: number) => table(['Rate', `Annuity factor for ${years} years`], rates.map((r) => [pct(r), f3(annuity(r, years))]));
const printedAnnuity = (q: Q, rate: number): number => Number(rowsOf(q).find((r) => r[0] === `${rate}%`)?.[1]);

const shieldToday = figureTemplate({
  id: 'V04.tax-saved-by-depreciation-that-stays-put',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const { real, inflation, money } = drawRates(rng);
    const n = rng.pick([4, 5, 6]);
    const tax = rng.pick(TAXES);
    const dep = rng.step(8, 30, 1) * 1_00_000;
    const saved = (dep * tax) / 100;
    const answer = near(saved * annuity(money, n));
    return {
      text: `${v.firm} buys ${v.thing} for ${rupees(dep * n)}. For tax, the price is written off in equal amounts over ${n} years. The tax rate is ${tax}%. The owners want a real return of ${pct(real)}, and general inflation is ${pct(inflation)} a year. What are the tax savings from depreciation worth today?`,
      tables: [annuityTable([real, real + inflation, money].sort((a, b) => a - b), n)],
      conventions: ['The money rate is the exact one, not the sum of two rates.', 'Tax is saved at the end of each year, and there is enough profit.', 'Round to the nearest rupee.'],
      hints: ['Does the depreciation of year 3 rise with prices?', 'In which terms is the tax saving stated, then?'],
      working: [
        { title: 'Saving of a year', text: `${rupees(dep * n)} ÷ ${n} × ${tax}% = ${rupees(saved)}, the same sum of money each year` },
        { title: 'Money rate', text: `${times(real)} × ${times(inflation)} − 1 = ${pct(money)}` },
        { title: 'Value today', text: `${rupees(saved)} × ${f3(annuity(money, n))} = ${rupees(answer)}` },
      ],
      explanation: `The savings are worth ${rupees(answer)}. Depreciation is a share of a price paid in the past. It does not grow with prices, so it is a flow in money terms and takes the money rate.`,
      answer,
      errors: keyed(rng, [
        err(near(saved * annuity(real, n)), 'Used the real rate.', 'That would be right only if the savings rose with prices. They do not.'),
        err(near(saved * annuity(real + inflation, n)), 'Added the two rates.', 'The exact money rate comes from multiplying the growth factors.'),
        err(near(((dep * (100 - tax)) / 100) * annuity(money, n)), 'Took what is left of depreciation after tax.', 'What counts is the tax that is not paid: depreciation × tax rate.'),
        err(near(dep * annuity(money, n)), 'Discounted the depreciation itself.', 'Depreciation is no receipt. It only saves tax.'),
        err(saved * n, 'Did not discount.', 'The savings come year by year.'),
        err(near(tidy(worthToday(factorsAt(money, n).map((_, i) => saved / (1 + inflation / 100) ** (i + 1)), factorsAt(money, n)))), 'Brought the savings to today’s prices, and then used the money rate.', 'That takes inflation off twice.'),
        err(near(saved * (1 - tax / 100) * annuity(money, n)), 'Taxed the saving once more.', 'It is tax that is not paid, and no income.'),
      ], 2),
    };
  },
  check(q) {
    const n = grab(q, /over (\d) years/);
    const [tax = NaN, real = NaN, infl = NaN] = percents(q);
    return near((at(amounts(q), 0) / n) * (tax / 100) * printedAnnuity(q, tidy(((100 + real) * (100 + infl)) / 100 - 100)));
  },
});

const shieldLost = figureTemplate({
  id: 'V04.what-inflation-takes-from-the-tax-saving',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const { real, inflation, money } = drawRates(rng);
    const n = rng.pick([4, 5, 6]);
    const tax = rng.pick(TAXES);
    const dep = rng.step(10, 40, 2) * 1_00_000;
    const saved = (dep * tax) / 100;
    const [ar, am] = [annuity(real, n), annuity(money, n)];
    const answer = near(tidy(saved * (ar - am)));
    return {
      text: `${v.firm} will write off ${v.thing} for tax by ${rupees(dep)} a year for ${n} years. The tax rate is ${tax}%. The owners want ${pct(real)} a year in real terms. When the plan was made, prices were stable. Now inflation of ${pct(inflation)} a year is expected, and all receipts and costs of the project will rise with it. By how much does this lower the net present value of the project?`,
      tables: [annuityTable([real, inflation, money].sort((a, b) => a - b), n)],
      conventions: ['The owners still want the same real return. There is no working capital, and the asset has no value at the end.', 'The tax rate stays the same, and the tax rules do not raise depreciation with prices.', 'Round to the nearest rupee.'],
      hints: ['Which flow of the project does not rise with prices?', 'Value it once at the real rate and once at the money rate.'],
      working: [
        { title: 'All else', text: 'Flows that rise with general prices, discounted at the money rate, keep their present value.' },
        { title: 'Tax saved in a year', text: `${rupees(dep)} × ${tax}% = ${rupees(saved)}` },
        { title: 'Money rate', text: `${times(real)} × ${times(inflation)} − 1 = ${pct(money)}` },
        { title: 'Loss of value', text: `${rupees(saved)} × (${f3(ar)} − ${f3(am)}) = ${rupees(answer)}` },
      ],
      explanation: `The NPV falls by ${rupees(answer)}. Only the tax saving from depreciation stands still while prices rise. So inflation makes tax heavier in real terms, even at an unchanged tax rate.`,
      answer,
      errors: keyed(rng, [
        err(near(tidy(dep * (ar - am))), 'Left out the tax rate.', 'Only the tax saved by depreciation is a flow, not depreciation itself.'),
        err(near(tidy(dep * (1 - tax / 100) * (ar - am))), 'Used the share that is left after tax.', 'What loses value is the tax saved: depreciation × tax rate.'),
        err(near(tidy(saved * (1 - tax / 100) * (ar - am))), 'Taxed the saving once more.', 'It is tax that is not paid, and no income.'),
        err(near(saved * am), 'Gave what the savings are still worth.', 'The question asks for the fall in value.'),
        err(near(tidy(saved * Math.abs(annuity(inflation, n) - am))), 'Compared the inflation rate with the money rate.', 'With stable prices, the owners would discount at their real rate.'),
        err(near(tidy(saved * (n - am))), 'Compared with savings that are not discounted.', 'With stable prices, they would still be discounted at the real rate.'),
      ], 2),
    };
  },
  check(q) {
    const [tax = NaN, real = NaN, infl = NaN] = percents(q);
    return near(tidy(((at(amounts(q), 0) * tax) / 100) * (printedAnnuity(q, real) - printedAnnuity(q, tidy(((100 + real) * (100 + infl)) / 100 - 100)))));
  },
});

// ---------------------------------------------------------------- c5: working capital

const addedStock = figureTemplate({
  id: 'V04.working-capital-added-in-a-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const sales = rng.step(40, 150, 5) * 1_00_000;
    const share = rng.pick([10, 15, 20, 25]);
    const [g, p] = [rng.int(4, 9), rng.int(7, 12)];
    if (g === p) return null;
    const n = rng.pick([1, 2, 3]);
    const both = tidy(((100 + g) * (100 + p)) / 100 - 100);
    const need = (year: number) => (share / 100) * risen(sales, both, year - 1);
    const answer = near(need(n + 1) - need(n));
    const rise = (rate: number) => near((share / 100) * (risen(sales, rate, n) - risen(sales, rate, n - 1)));
    return {
      text: `${v.firm} expects its new ${v.one} to sell goods for ${rupees(sales)} in year 1, in money terms. After that the quantity sold grows by ${g}% a year, and the price rises by ${p}% a year. At the start of each year, working capital of ${share}% of the sales of that year must be in place. The project lasts 5 years. How much must the firm **pay in** for working capital at the **end of year ${n}**?`,
      conventions: [`The end of year ${n} is the start of year ${n + 1}. Round to the nearest rupee.`],
      hints: ['How much must be tied up in the coming year, and how much is there already?', 'Quantity and price multiply each other.'],
      working: [
        { title: 'Growth of sales in a year', text: `${times(g)} × ${times(p)} = ${times(both)}` },
        { title: `Needed for year ${n + 1}`, text: `${share}% of ${rupees(near(risen(sales, both, n)))} = ${rupees(near(need(n + 1)))}` },
        { title: `In place since the start of year ${n}`, text: `${share}% of ${rupees(near(risen(sales, both, n - 1)))} = ${rupees(near(need(n)))}` },
        { title: 'To be added', text: rupees(answer) },
      ],
      explanation: `${rupees(answer)} has to be added. Without the rise in prices it would be ${rupees(rise(g))}. Dearer stock and larger debts of customers tie up more money, even apart from growth.`,
      answer,
      errors: keyed(rng, [
        err(near(need(n + 1)), 'Paid in the full need again.', 'The working capital of the year before is still there. Only the rise is a flow.'),
        err(rise(g), 'Left out the rise in price.', 'The same goods tie up more money when they are dearer.'),
        err(near(need(n + 2) - need(n + 1)), 'Took the rise of the year after.', `At the end of year ${n}, the need of year ${n + 1} is met.`),
        ...(n > 1 ? [err(near(need(n) - need(n - 1)), 'Took the rise of the year before.', `At the end of year ${n}, the need of year ${n + 1} is met.`)] : []),
        err(near(risen(sales, both, n) - risen(sales, both, n - 1)), 'Took the whole rise in sales.', `Only ${share}% of it is tied up.`),
        err(rise(p), 'Left out the growth in quantity.', 'More goods tie up more money.'),
      ], 2),
    };
  },
  check(q) {
    const [g = NaN, p = NaN, share = NaN] = percents(q);
    const n = grab(q, /end of year (\d)\*\*\?/);
    const both = ((100 + g) * (100 + p)) / 100 - 100;
    const flows = workingCapitalFlows(risingFlows(at(amounts(q), 0) / (1 + both / 100), both, 5).map((x) => (x * share) / 100));
    return near(-at(flows, n));
  },
});

const costOfStock = figureTemplate({
  id: 'V04.cost-of-working-capital-that-grows',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const { inflation, money } = drawRates(rng);
    const p = rng.pick([inflation, inflation + 2, 5, 10]);
    const first = rng.step(10, 60, 2) * 1_00_000;
    const needs = [0, 1, 2].map((k) => near(risen(first, p, k)));
    const flows = workingCapitalFlows(needs);
    const f = factorsAt(money, 3);
    const cost = (xs: readonly number[]) => near(tidy(-(at(xs, 0) + worthToday(xs.slice(1), f))));
    const answer = cost(flows);
    const last = at(needs, 2);
    return {
      text: `A project of ${v.firm} runs for 3 years. It needs working capital of ${rupees(first)} now. The need rises by ${p}% a year with prices, and the addition is paid in at the end of years 1 and 2. At the end of year 3 all of it comes back in cash. The cost of capital is ${pct(money)} in money terms. By how much does working capital lower the net present value of the project?`,
      tables: [factorSheet([money], 3)],
      conventions: [ROUND, NO_TAX],
      hints: ['Only a change of the need is a flow.', 'What is set free at the end is the last level, not the first.'],
      working: [
        { title: 'Need', text: `Now ${rupees(at(needs, 0))}; year 2 ${rupees(at(needs, 1))}; year 3 ${rupees(at(needs, 2))}` },
        { title: 'Flows', text: `Now ${signedRupees(at(flows, 0))}; year 1 ${signedRupees(at(flows, 1))}; year 2 ${signedRupees(at(flows, 2))}; year 3 ${rupees(at(flows, 3))}` },
        { title: 'Present value', text: `${rupees(at(needs, 0))} + ${rupees(-at(flows, 1))} × ${f3(at(f, 0))} + ${rupees(-at(flows, 2))} × ${f3(at(f, 1))} − ${rupees(last)} × ${f3(at(f, 2))} = ${rupees(answer)}` },
      ],
      explanation: `Working capital costs the project ${rupees(answer)} in money of today, although every rupee comes back. The cost is the return that this money could have earned elsewhere.`,
      answer,
      errors: keyed(rng, [
        err(cost([-first, 0, 0, first]), 'Kept the working capital at its first level.', 'With rising prices, the same stock ties up more money each year.'),
        err(cost([-first, at(flows, 1), at(flows, 2), first]), 'Took back only the first sum.', 'The additions come back at the end as well.'),
        err(cost([-first, -at(needs, 1), -at(needs, 2), first + at(needs, 1) + at(needs, 2)]), 'Paid in the full need each year.', 'What was paid in before is still in place. Only the rise is a flow.'),
        err(near(first - last * at(f, 2)), 'Left out the additions of years 1 and 2.', 'They are paid in on the way.'),
        err(cost([-first, at(flows, 1), at(flows, 2), 0]), 'Left out the money that comes back.', 'Stock is sold and customers pay at the end.'),
      ], 2),
    };
  },
  check(q) {
    const [p = NaN, money = NaN] = percents(q);
    const [a, b, c] = [0, 1, 2].map((k) => near(at(amounts(q), 0) * (1 + p / 100) ** k)) as [number, number, number];
    const [f1, f2, f4] = factorColumn(q, money) as [number, number, number];
    // Each need is tied up for one year.
    return near(tidy(a * (1 - f1) + b * (f1 - f2) + c * (f2 - f4)));
  },
});

// ---------------------------------------------------------------- c6: whole projects

const wholeProject = computedTextTemplate({
  id: 'V04.npv-with-a-rise-for-each-line',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const v = pickVenture(rng);
    const n = 3;
    const money = rng.pick([12, 13, 14, 15, 16]);
    const tax = rng.pick(TAXES);
    const [rs, rc] = [rng.int(3, 7), rng.int(5, 11)];
    if (rs === rc) return null;
    const sales = rng.step(40, 120, 5) * 1_00_000;
    const costs = Math.round((sales * rng.step(0.45, 0.6, 0.01)) / 50_000) * 50_000;
    const cash = cashInMoney([{ today: sales, rise: rs }, { today: -costs, rise: rc }], n).map(near);
    const f = factorsAt(money, n);
    const guess = worthToday(cash, f) * (1 - tax / 100);
    const dep = Math.round((guess * rng.pick([1.12, 1.2, 1.25, 1.36, 1.42, 1.48])) / n / 50_000) * 50_000;
    const outlay = dep * n;
    const flowsOf = (c: readonly number[], d: readonly number[]) => afterTax(c, d, tax).map((x) => near(tidy(x)));
    const flat = [dep, dep, dep];
    const flows = flowsOf(cash, flat);
    const npv = (xs: readonly number[]) => near(tidy(worthToday(xs, f))) - outlay;
    const answer = npv(flows);
    if (Math.abs(answer) < 30_000 || cash.some((c) => c - dep < 20_000)) return null;
    const errors = signedErrors(rng, answer, [
      err(npv(flowsOf([1, 2, 3].map(() => sales - costs), flat)), 'Discounted today’s prices at the money rate.', 'Receipts and costs must first be raised to the money of their year.', true),
      err(npv(flowsOf([1, 2, 3].map((k) => near(risen(sales - costs, rs, k))), flat)), 'Raised the margin at the rate of the sales price.', 'Costs rise at their own rate.'),
      err(npv(flowsOf(cash, flat.map((d, i) => near(risen(d, rs, i + 1))))), 'Raised the depreciation with prices.', 'It is a share of the price paid now and stays the same.'),
      err(npv(cash.map((c) => near(c * (1 - tax / 100)))), 'Charged tax without taking off depreciation.', 'Depreciation lowers the taxable profit.'),
      err(npv(flows.map((x) => x - dep)), 'Took profit after tax for the cash flow.', 'Depreciation is no payment, so it is added back.'),
    ], npvVerdict, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    return {
      text: `${v.firm} can buy ${v.thing} for ${rupees(outlay)}. It lasts ${n} years, is written off for tax in equal amounts, and is worth nothing at the end. At today’s prices, it brings in sales of ${rupees(sales)} a year and causes cash costs of ${rupees(costs)}. Sales prices rise by ${rs}% a year and costs by ${rc}%. The tax rate is ${tax}%, and the cost of capital is ${money}% in money terms. What should the firm do?`,
      tables: [factorSheet([money], n)],
      conventions: [END, FROM_NOW, `${TAX_AT_ONCE} Work to the nearest rupee.`],
      hints: ['Raise sales and costs, each at its own rate.', 'Leave depreciation as it is.'],
      working: [
        { title: 'Cash profit in money terms', text: cash.map((c, i) => `Year ${i + 1}: ${rupees(c)}`).join('; ') },
        { title: 'Depreciation', text: `${rupees(outlay)} ÷ ${n} = ${rupees(dep)}` },
        { title: 'Cash after tax', text: flows.map((c, i) => `Year ${i + 1}: ${rupees(at(cash, i))} − ${tax}% of ${rupees(at(cash, i) - dep)} = ${rupees(c)}`).join('; ') },
        { title: 'Net present value', text: `${flows.map((c, i) => `${rupees(c)} × ${f3(at(f, i))}`).join(' + ')}, less ${rupees(outlay)}: ${signedRupees(answer)}` },
      ],
      explanation: `NPV is ${signedRupees(answer)}. Flows and rate are both in money terms, each line has its own rise, and depreciation has none.`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check(q) {
    const [outlay = NaN, sales = NaN, costs = NaN] = amounts(q);
    const [rs = NaN, rc = NaN, tax = NaN, money = NaN] = percents(q);
    const t = tax / 100;
    const flows = [1, 2, 3].map((k) => near(tidy(near(sales * (1 + rs / 100) ** k - costs * (1 + rc / 100) ** k) * (1 - t) + (t * outlay) / 3)));
    return npvVerdict(near(tidy(worthToday(flows, factorColumn(q, money)))) - outlay);
  },
});

const putRight = computedTextTemplate({
  id: 'V04.npv-put-right',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const v = pickVenture(rng);
    const { real, inflation, money } = drawRates(rng);
    const n = 4;
    const yearly = rng.step(30, 90, 2) * 10_000;
    const [ar, am] = [factorSum(real, n), factorSum(money, n)];
    const outlay = Math.round((yearly * am * rng.pick([0.92, 0.97, 1.03, 1.05, 1.08, 1.2])) / 10_000) * 10_000;
    const said = near(yearly * am) - outlay;
    const answer = near(yearly * ar) - outlay;
    if (Math.abs(said) < 5000 || Math.abs(answer) < 8000) return null;
    const errors = signedErrors(rng, answer, [
      err(near(said * (1 + inflation / 100)), 'Raised the reported NPV by a year of inflation.', 'The outlay is paid now and does not change. Only the inflows are too low.', true),
      err(near(said * (1 + inflation / 100) ** n), `Raised the reported NPV by ${n} years of inflation.`, 'The outlay is paid now and does not change.'),
      err(near((said + outlay) * (1 + inflation / 100)) - outlay, 'Raised all inflows by one year of inflation.', `The flow of year ${n} has ${n} rises.`),
      err(near((said + outlay) * (1 + inflation / 100) ** n) - outlay, `Raised all inflows by ${n} years of inflation.`, 'The flow of year 1 has only one rise.'),
      err(yearly * n - outlay, 'Did not discount.', 'With stable prices too, owners want a return.'),
    ], signedRupees, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    return {
      text: `An analyst of ${v.firm} reports a net present value of ${signedRupees(said)} for ${v.thing}. The outlay is ${rupees(outlay)}. The inflows are the same sum each year for ${n} years, **at today’s prices**, and rise with general inflation of ${pct(inflation)}. The analyst discounted these sums at ${pct(money)}, the cost of capital **in money terms**. What is the right net present value?`,
      tables: [factorSheet([real, money], n)],
      conventions: [END, ROUND, NO_TAX],
      hints: ['Which yearly sum did the analyst use? Work back to it.', 'Then value it at the rate that fits today’s prices.'],
      working: [
        { title: 'What the analyst valued', text: `${rupees(outlay)} ${said < 0 ? '−' : '+'} ${rupees(Math.abs(said))} = ${rupees(said + outlay)}` },
        { title: 'Yearly sum', text: `${rupees(said + outlay)} ÷ ${f3(am)} (sum of the factors at ${pct(money)}) = ${rupees(yearly)}` },
        { title: 'Right value', text: `${rupees(yearly)} × ${f3(ar)} (sum of the factors at ${pct(real)}) = ${rupees(near(yearly * ar))}` },
        { title: 'Net present value', text: `${rupees(near(yearly * ar))} − ${rupees(outlay)}: ${signedRupees(answer)}` },
      ],
      explanation: `The right figure is ${signedRupees(answer)}. A money rate takes off inflation that flows at today’s prices never held${said < 0 && answer > 0 ? ', and here it would have killed a sound project' : ''}.`,
      correct: signedRupees(answer),
      errors,
    };
  },
  check(q) {
    const [said0 = NaN, outlay = NaN] = amounts(q);
    const said = /value of −/.test(q.prompt.text) ? -said0 : said0;
    const [infl = NaN, money = NaN] = percents(q);
    const real = tidy(((100 + money) / (100 + infl) - 1) * 100);
    const yearly = Math.round((said + outlay) / sum(factorColumn(q, money)) / 10) * 10;
    return signedRupees(near(tidy(yearly * sum(factorColumn(q, real)))) - outlay);
  },
});

// ---------------------------------------------------------------- c7: fixed prices, and waiting

const fixedPrice = figureTemplate({
  id: 'V04.fixed-price-that-covers-rising-costs',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const v = pickVenture(rng);
    const n = 3;
    const money = rng.pick([12, 13, 14, 15, 16]);
    const g = rng.int(5, 12);
    const units = rng.pick([10_000, 20_000, 25_000, 40_000, 50_000]);
    const cost = rng.step(40, 160, 10);
    const outlay = Math.round((units * cost * rng.pick([0.6, 0.8, 1, 1.2])) / 1_00_000) * 1_00_000;
    const f = factorsAt(money, n);
    const a = factorSum(money, n);
    const paid = risingFlows(cost, g, n).map((x) => tidy(x));
    const running = worthToday(paid, f);
    const answer = outlay / (units * a) + running / a;
    const [c1, c2, c3] = paid as [number, number, number];
    const p3 = (x: number) => String(tidy(x));
    return {
      text: `A buyer offers ${v.firm} a contract for ${rupees(units).replace('₹ ', '')} cartons of ${v.goods} a year for ${n} years, at a price that is **fixed for all ${n} years**. The firm would have to spend ${rupees(outlay)} now. At today’s prices, a carton costs ${rupees(cost)} in cash, and this cost rises by ${g}% a year. The cost of capital is ${money}% in money terms. What is the lowest price for a carton at which the contract does not lower the value of the firm?`,
      tables: [factorSheet([money], n)],
      conventions: [END, FROM_NOW, 'Use the factors given. Round only the price, to two decimal places.', NO_TAX],
      hints: ['What are the costs of all years worth today, for one carton a year?', 'A fixed price is the same sum each year. Divide by the sum of the factors.'],
      working: [
        { title: 'Cost of a carton', text: `Year 1: ₹ ${p3(c1)}; year 2: ₹ ${p3(c2)}; year 3: ₹ ${p3(c3)}` },
        { title: 'Value today of these costs', text: `${paid.map((x, i) => `${p3(x)} × ${f3(at(f, i))}`).join(' + ')} = ₹ ${tidy(near(running * 10_000) / 10_000)}` },
        { title: 'Outlay for one carton a year', text: `${rupees(outlay)} ÷ ${rupees(units).replace('₹ ', '')} = ₹ ${tidy(outlay / units)}` },
        { title: 'Lowest price', text: `(${tidy(outlay / units)} + ${tidy(near(running * 10_000) / 10_000)}) ÷ ${f3(a)} = ${PAISE.text(answer)}` },
      ],
      explanation: `At ${PAISE.text(answer)}, NPV is nil. With a fixed price, the seller carries the whole risk that costs rise faster than planned. A clause that lets the price follow an index would share it.`,
      answer,
      errors: keyed(rng, [
        err(outlay / (units * a) + cost, 'Kept the cost at today’s level.', `It rises by ${g}% a year, and the price does not.`),
        err(outlay / (units * a) + c1, 'Used the cost of year 1 for all years.', 'It goes on rising.'),
        err(outlay / (units * a) + c3, 'Used the cost of the last year for all years.', 'In the earlier years the cost is lower.'),
        err(outlay / (units * n) + sum(paid) / n, 'Took plain averages.', 'The outlay is paid now and must earn a return.'),
        err(running / a, 'Left out the outlay.', 'The price must bring it back as well.'),
      ], 2),
    };
  },
  check(q) {
    const units = grab(q, /for ([\d,]+) cartons/);
    const [outlay = NaN, cost = NaN] = amounts(q);
    const [g = NaN, money = NaN] = percents(q);
    const f = factorColumn(q, money);
    return tidy((outlay / units + sum(f.map((x, i) => x * cost * (1 + g / 100) ** (i + 1)))) / sum(f));
  },
});

const nowOrLater = (x: number): string => (x > 0 ? `Start now: it adds ${rupees(x)} more` : `Wait a year: it adds ${rupees(-x)} more`);
const waitAYear = computedTextTemplate({
  id: 'V04.start-now-or-wait-a-year',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const v = pickVenture(rng);
    const money = rng.pick([10, 12, 14, 15, 16]);
    const f1 = at(factorsAt(money, 1), 0);
    const outlay = rng.step(40, 120, 5) * 1_00_000;
    const worth = Math.round((outlay * rng.pick([1.1, 1.15, 1.2, 1.25, 1.3])) / 1_00_000) * 1_00_000;
    const [po, pw] = [rng.int(0, 16), rng.int(2, 16)];
    if (Math.abs(po - pw) < 2) return null;
    const [o2, w2] = [(outlay * (100 + po)) / 100, (worth * (100 + pw)) / 100];
    const [npv0, npv1] = [worth - outlay, w2 - o2];
    const later = near(tidy(npv1 * f1));
    const answer = npv0 - later;
    if (npv1 <= 0 || Math.abs(answer) < 0.02 * npv0) return null;
    const errors = signedErrors(rng, answer, [
      err(npv0 - npv1, 'Compared two sums of different dates.', `The value found for next year has to be discounted by one year: × ${f3(f1)}.`, true),
      err(near(tidy(npv0 - (w2 * f1 - outlay))), 'Kept the outlay at today’s price.', `In a year it will cost ${rupees(o2)}, and it is paid then.`),
      err(near(tidy(npv0 - (worth - o2) * f1)), 'Left the inflows at their present level.', `Seen from next year, they are worth ${pw}% more.`),
      err(near(tidy(npv0 - (w2 * f1 - o2))), 'Discounted the inflows, but not the outlay.', 'If the firm waits, both move by a year.'),
    ], nowOrLater, { mistake: 'Turned the comparison round.', why: 'The choice with the higher value of today is the better one.' });
    if (errors === null) return null;
    return {
      text: `${v.firm} can put up ${v.thing} now for ${rupees(outlay)}. Its inflows are worth ${rupees(worth)} today. It could also wait exactly one year. The price of the equipment will then be ${po === 0 ? 'the same as today' : `${po}% higher`}. As selling prices rise too, the inflows will then be worth ${pw}% more, measured at that date. The cost of capital is ${money}% in money terms, and the factor for one year is ${f3(f1)}. What should the firm do?`,
      conventions: ['The project can be done once, now or in a year. Nothing else changes.', 'Compare the two choices in money of today, to the nearest rupee.', NO_TAX],
      hints: ['Find the net present value of a start next year, as seen next year.', 'Bring it back to today.'],
      working: [
        { title: 'Start now', text: `${rupees(worth)} − ${rupees(outlay)} = ${rupees(npv0)}` },
        { title: 'Start in a year, seen then', text: `${rupees(w2)} − ${rupees(o2)} = ${rupees(npv1)}` },
        { title: 'The same, seen today', text: `${rupees(npv1)} × ${f3(f1)} = ${rupees(later)}` },
      ],
      explanation: `${answer > 0 ? 'A start now' : 'Waiting'} adds ${rupees(Math.abs(answer))} more. Rising prices of equipment alone do not settle the matter: the inflows change as well, and a later gain is worth less today.`,
      correct: nowOrLater(answer),
      errors,
    };
  },
  check(q) {
    const [outlay = NaN, worth = NaN] = amounts(q);
    const po = /the same as today/.test(q.prompt.text) ? 0 : grab(q, /then be (\d+)% higher/);
    const pw = grab(q, /worth (\d+)% more/);
    return nowOrLater(worth - outlay - near(tidy(((worth * (100 + pw) - outlay * (100 + po)) / 100) * grab(q, /one year is (\d\.\d+)/))));
  },
});

export const projectTemplates: Template[] = [shieldToday, shieldLost, addedStock, costOfStock, wholeProject, putRight, fixedPrice, waitAYear].map((t) => twoMarks(t as Template));
