/** V01 figure templates: costs that change (c1), chances given up and sales lost (c2), working capital (c3), the date of the tax (c4). */
import { cashOfSale, workingCapitalFlows, worthToday, yearlyTax } from '@/engine/investment/projectFlows';
import type { Template } from '../api';
import {
  ADD_FACTORS, NEAREST, OTHER_PROFIT, PAY, RATES, RUPEES, TAX_NOW, amounts, at, computedTextTemplate, count, dot, err, factorTableOf, factorText, factorsOf, figureTemplate, grab,
  keyed, money, near, percents, pickLaunch, pickPlant, rupees, signedErrors, sum, tidy, twoMarks, val, yearColumn, yearsTable,
} from './V01.shared';

const TAX = [25, 30, 35] as const;

// ---------------------------------------------------------------- c1

const overheads = figureTemplate({
  id: 'V01.overheads-that-count',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const [insurance, foreman, rent] = [rng.step(40_000, 90_000, 10_000), rng.step(2_40_000, 3_60_000, 20_000), rng.step(1_50_000, 3_00_000, 10_000)];
    const clerk = rng.step(1_20_000, 2_00_000, 20_000);
    const office = clerk + rng.step(1_00_000, 2_50_000, 10_000);
    const tax = rng.pick(TAX);
    const net = (x: number) => tidy((x * (100 - tax)) / 100);
    const own = insurance + foreman + clerk;
    return {
      text: `The accounts department of ${c.firm} charges the project “${c.make}” with the overheads in the table. The firm rents its factory and will go on renting it, with the project or without it. In the share of office salaries there is ${rupees(clerk)} for a clerk who will be hired for the project. The other office staff are employed already. The tax rate is ${tax}%. Which yearly cash cost of overheads, after tax, belongs to the project?`,
      tables: [money([['Insurance of the new machine', insurance], ['Foreman hired for the project', foreman], ['Share of factory rent', rent], ['Share of office salaries', office]], ['Charged to the project', 'Amount a year'])],
      conventions: [OTHER_PROFIT],
      hints: ['Which of these sums would the firm save if it gave the project up?'],
      working: [
        { title: 'Costs caused by the project', text: `${rupees(insurance)} + ${rupees(foreman)} + ${rupees(clerk)} = ${rupees(own)}` },
        { title: 'After tax', text: `${rupees(own)} × ${100 - tax}% = ${rupees(net(own))}` },
      ],
      explanation: `Insurance, foreman and clerk cost ${rupees(own)}, or ${rupees(net(own))} after tax. The rent and the other salaries are paid in any case.`,
      answer: net(own),
      errors: keyed(rng, [
        err(net(insurance + foreman), 'Left out the clerk.', 'The clerk is hired for the project, although the cost is hidden in a shared line.'),
        err(net(insurance + foreman + office), 'Counted the whole share of office salaries.', 'Only the clerk is new. The others are paid with the project or without it.'),
        err(net(own + rent), 'Counted the share of rent.', 'The rent does not change if the project goes ahead.'),
        err(own, 'Forgot the tax.', `Each rupee of cost lowers the tax by ${tax} paise.`),
        err(net(insurance + foreman + office + rent), 'Took all that the accounts department charges.', 'A share of a cost that is there already is no flow of the project.'),
      ], 3),
    };
  },
  check: (q) => ((val(q, 'Insurance of the new machine') + val(q, 'Foreman hired for the project') + at(amounts(q), 0)) * (100 - at(percents(q), 0))) / 100,
});

const workers = figureTemplate({
  id: 'V01.workers-who-are-idle-now',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const [k, tax] = [rng.pick(RATES), rng.pick([25, 30])];
    const f = factorsOf(k, 4);
    const all = rng.pick([20, 24, 30, 36, 40]);
    const idle = all / 2 + rng.pick([-4, -2, 2, 4]);
    const wage = rng.step(1_50_000, 2_40_000, 10_000);
    const [early, late] = [at(f, 0) + at(f, 1), at(f, 2) + at(f, 3)];
    const pv = (a: number, b: number, t = tax) => near((wage * (100 - t) * (a * early + b * late)) / 100);
    const net = (n: number) => tidy((n * wage * (100 - tax)) / 100);
    const answer = pv(all - idle, all);
    return {
      text: `A project of ${c.firm} for ${c.make} runs for 4 years and needs ${all} workers at ${rupees(wage)} a year each. ${idle} of them come from a closed workshop. By an agreement, the firm pays these ${idle} in years 1 and 2 even if there is no work for them, and after that they would leave. All others have to be hired. The tax rate is ${tax}%. What is the present value of the wages, after tax, that belong to the project?`,
      tables: [factorTableOf(k, 4)],
      conventions: [PAY, OTHER_PROFIT, ADD_FACTORS, NEAREST],
      hints: [`In years 1 and 2, for how many workers does the firm pay more because of the project?`, 'What changes in year 3?'],
      working: [
        { title: 'Years 1 and 2', text: `${all - idle} hired workers × ${rupees(wage)} × ${100 - tax}% = ${rupees(net(all - idle))} a year` },
        { title: 'Years 3 and 4', text: `All ${all} workers: ${rupees(net(all))} a year` },
        { title: 'Present value', text: `${rupees(net(all - idle))} × ${factorText(early)} + ${rupees(net(all))} × ${factorText(late)} = ${rupees(answer)}` },
      ],
      explanation: `For two years the ${idle} workers cost the project nothing, as they are paid anyway. From year 3 on they stay only because of the project, so their wages count.`,
      answer,
      errors: keyed(rng, [
        err(pv(all, all), 'Counted all wages from year 1.', `The ${idle} idle workers are paid in years 1 and 2 with the project or without it.`),
        err(pv(all - idle, all - idle), `Left the ${idle} workers out for all four years.`, 'Without the project they would leave after year 2.'),
        err(pv(all - idle, all, 0), 'Forgot the tax saved.', 'Wages lower the taxable profit.'),
        err(pv(idle, all), 'Counted the idle workers in years 1 and 2, and not the hired ones.', 'The hired ones are the new cost.'),
        err(near(net(all - idle) * 2 + net(all) * 2), 'Did not discount.', 'The question asks for the value today.'),
      ], 3),
    };
  },
  check(q) {
    const [all, idle] = [grab(q, /needs (\d+) workers/), grab(q, /(\d+) of them come/)];
    const f = yearColumn(q, 'Factor');
    const paid = f.map((x, i) => x * (i < 2 ? all - idle : all));
    return near(sum(paid) * at(amounts(q), 0) * (1 - at(percents(q), 0) / 100));
  },
});

// ---------------------------------------------------------------- c2

const lostSales = figureTemplate({
  id: 'V01.sales-lost-to-the-new-product',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const units = rng.step(12_000, 30_000, 1000);
    const each = rng.step(60, 120, 10);
    const lost = rng.step(4_000, 9_000, 1000);
    const anyway = rng.step(1_000, lost - 2_000, 1000);
    const oldEach = rng.step(40, 90, 10);
    const fixed = rng.step(2_00_000, 5_00_000, 50_000);
    const tax = rng.pick(TAX);
    const net = (gone: number) => tidy(((units * each - gone * oldEach - fixed) * (100 - tax)) / 100);
    const answer = net(lost - anyway);
    if (lost === 2 * anyway) return null;
    return {
      text: `${c.firm} plans to sell ${count(units)} packs of ${c.make} a year, with a contribution of ${rupees(each)} a pack. New fixed costs, paid in cash, are ${rupees(fixed)} a year. Once the new product is out, the firm will sell ${count(lost)} packs fewer of its ${c.old}, with a contribution of ${rupees(oldEach)} a pack. A rival is about to launch a similar product. Because of the rival, ${count(anyway)} of these ${count(lost)} packs would be lost even if ${c.firm} did nothing. The tax rate is ${tax}%. What yearly cash flow after tax belongs to the project, apart from the tax saved by depreciation?`,
      conventions: [TAX_NOW],
      hints: [`Compare two futures: one with the project, one without it. How many packs of ${c.old} does the firm sell in each?`],
      working: [
        { title: 'Contribution of the new product', text: `${count(units)} × ${rupees(each)} = ${rupees(units * each)}` },
        { title: 'Sales lost because of it', text: `(${count(lost)} − ${count(anyway)}) × ${rupees(oldEach)} = ${rupees((lost - anyway) * oldEach)}` },
        { title: 'Before tax', text: `${rupees(units * each)} − ${rupees((lost - anyway) * oldEach)} − ${rupees(fixed)} = ${rupees(units * each - (lost - anyway) * oldEach - fixed)}` },
        { title: 'After tax', text: `× ${100 - tax}% = ${rupees(answer)}` },
      ],
      explanation: `The project is charged only with the ${count(lost - anyway)} packs that would still be sold without it. The ${count(anyway)} packs that go to the rival are lost in both futures.`,
      answer,
      errors: keyed(rng, [
        err(net(lost), `Charged the project with all ${count(lost)} packs.`, `${count(anyway)} of them are lost to the rival in any case.`),
        err(net(0), 'Left out the lost sales.', `The new product takes buyers away from the ${c.old}.`),
        err(net(anyway), 'Charged the packs that go to the rival.', 'These are the ones that the project does not cause.'),
        err(answer / (1 - tax / 100), 'Stopped before tax.', 'The question asks for the flow after tax.'),
        err(tidy(net(lost - anyway) + (fixed * (100 - tax)) / 100), 'Left out the new fixed costs.', 'They are paid only if the project goes ahead.'),
      ], 3),
    };
  },
  check(q) {
    const [each = NaN, fixed = NaN, oldEach = NaN] = amounts(q);
    const [units, lost, anyway] = [grab(q, /sell ([\d,]+) packs of/), grab(q, /sell ([\d,]+) packs fewer/), grab(q, /rival, ([\d,]+) of these/)];
    return (units * each - fixed - lost * oldEach + anyway * oldEach) * (1 - at(percents(q), 0) / 100);
  },
});

const land = figureTemplate({
  id: 'V01.cost-of-land-already-owned',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const [k, tax] = [rng.pick(RATES), rng.pick([10, 15, 20])];
    const years = rng.pick([4, 5, 6]);
    const f = at(factorsOf(k, years), years - 1);
    const paid = rng.step(8, 15, 1) * 1_00_000;
    const now = paid + rng.step(10, 25, 1) * 1_00_000;
    const later = now + rng.step(3, 12, 1) * 1_00_000;
    const [cash0, cash1] = [cashOfSale(now, paid, tax), cashOfSale(later, paid, tax)];
    const answer = near(cash0 - cash1 * f);
    if (answer < 0.12 * now) return null;
    return {
      text: `${c.firm} bought a plot of land years ago for ${rupees(paid)}. It lies idle and could be sold today for ${rupees(now)}. The project for ${c.make} would need it for ${years} years. After that it could be sold for ${rupees(later)}. In either case, the gain over the price once paid is taxed at ${tax}%, on the day of the sale. The factor for year ${years} at ${k}% is ${factorText(f)}. With which amount, in money of today, should the project be charged for the land?`,
      conventions: [NEAREST],
      hints: ['What does the firm give up today by keeping the land?', 'What does it still get at the end?'],
      working: [
        { title: 'Given up today', text: `${rupees(now)} − ${tax}% of ${rupees(now - paid)} = ${rupees(cash0)}` },
        { title: `Received after ${years} years`, text: `${rupees(later)} − ${tax}% of ${rupees(later - paid)} = ${rupees(cash1)}` },
        { title: 'Charge', text: `${rupees(cash0)} − ${rupees(cash1)} × ${factorText(f)} = ${rupees(answer)}` },
      ],
      explanation: `The price of ${rupees(paid)} is a matter of the past and matters only for the tax. By using the land, the firm gives up ${rupees(cash0)} today and gets ${rupees(cash1)} much later. The difference in today’s money, ${rupees(answer)}, is a cost of the project.`,
      answer,
      errors: keyed(rng, [
        err(cash0, 'Left out the sale at the end.', `The land is still there after ${years} years.`),
        err(paid, 'Took the price once paid.', 'That money is spent. What counts is what the land would bring today.'),
        err(near(now - later * f), 'Left out the tax on both sales.', 'The firm keeps only what is left after tax.'),
        err(near(cash0 - later * f), 'Left out the tax on the later sale.', 'The later gain is taxed as well.'),
        err(now, 'Took the price of today without tax and without the later sale.', 'The firm would not keep all of it, and the land still has a value at the end.'),
      ], 3),
    };
  },
  check(q) {
    const [paid = NaN, now = NaN, later = NaN] = amounts(q);
    const t = at(percents(q), 0) / 100;
    const f = grab(q, /% is (\d\.\d+)/);
    return near((now - later * f) * (1 - t) + paid * t * (1 - f));
  },
});

// ---------------------------------------------------------------- c3

const inOrOut = (n: number): string => (n < 0 ? `${rupees(-n)} goes in` : `${rupees(n)} comes out`);
const stockFlow = computedTextTemplate({
  id: 'V01.working-capital-in-one-year',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const c = pickLaunch(rng);
    const pct = rng.pick([10, 15, 20, 25]);
    const up = rng.pick([40, 50, 60, 80]);
    const s1 = up + rng.pick([20, 30, 40]);
    const s = [up, s1, s1 + rng.pick([10, 20, 30]), s1 - rng.pick([10, 20])].map((x) => x * 1_00_000);
    const flows = workingCapitalFlows(s, pct);
    const k = rng.pick([1, 2, 3]);
    const answer = tidy(at(flows, k));
    const held = (i: number) => tidy((at(s, i) * pct) / 100);
    const errors = signedErrors(rng, answer, [
      err(-held(k), 'Took the whole working capital for the coming year.', 'Most of it is there already. Only the change is a cash flow.', true),
      err(k > 1 ? tidy(at(flows, k - 1)) : -held(0), 'Moved the change one year.', `The money must be there before the sales of year ${k + 1} are made.`),
      err(held(k - 1), 'Took back all that was held, and forgot what is needed next.', 'The business goes on, so only the change moves.'),
      err(tidy(at(s, k - 1) - at(s, k)), 'Took the change in sales itself.', `Only ${pct}% of the sales is tied up.`),
    ], inOrOut, { mistake: 'Took the direction the wrong way round.', why: 'Rising sales need more stock and debtors, so cash goes in. Falling sales set cash free.' });
    if (errors === null) return null;
    return {
      text: `For its new ${c.make}, ${c.firm} must hold stock and debtors worth ${pct}% of the sales of a year. This money has to be there when the year begins. The table shows the sales planned. What happens to the cash in working capital **at the end of year ${k}**?`,
      tables: [yearsTable([['Sales', s]])],
      conventions: ['The end of a year is the start of the next one.'],
      hints: [`What is held during year ${k}, and what must be ready for year ${k + 1}?`],
      working: [
        { title: `Held for year ${k}`, text: `${pct}% of ${rupees(at(s, k - 1))} = ${rupees(held(k - 1))}` },
        { title: `Needed for year ${k + 1}`, text: `${pct}% of ${rupees(at(s, k))} = ${rupees(held(k))}` },
        { title: 'Change', text: inOrOut(answer) },
      ],
      explanation: `Only the change is a flow. ${answer < 0 ? 'Sales rise next year, so more cash is tied up.' : 'Sales fall next year, so a part of the cash is set free, before the project ends.'}`,
      correct: inOrOut(answer),
      errors,
    };
  },
  check(q) {
    const s = yearColumn(q, 'Sales');
    const k = grab(q, /end of year (\d)/);
    return inOrOut(tidy(((at(s, k - 1) - at(s, k)) * at(percents(q), 0)) / 100));
  },
});

const stockWorth = figureTemplate({
  id: 'V01.what-working-capital-costs',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 3);
    const pct = rng.pick([15, 20, 25]);
    const back = rng.pick([80, 85, 90]);
    const a = rng.pick([40, 50, 60]);
    const s = [a, a + rng.pick([20, 30, 40]), a + rng.pick([10, 50, 60])].map((x) => x * 1_00_000);
    if (at(s, 1) === at(s, 2)) return null;
    const flows = workingCapitalFlows(s, pct, back).map(tidy);
    const cost = (xs: readonly number[]) => near(-worthToday(xs, f));
    const held = s.map((x) => tidy((x * pct) / 100));
    const answer = cost(flows);
    return {
      text: `Sales of ${c.make} by ${c.firm} are planned as in the table. Before each year begins, the firm must have ${pct}% of that year’s sales in stock and debtors. After year 3 the project ends. The firm then recovers only ${back}% of what it holds, as some goods and claims turn out worthless. By how much does the working capital lower the net present value of the project?`,
      tables: [yearsTable([['Sales', s], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: ['The end of a year is the start of the next one.', 'Ignore tax on the part that is lost.', NEAREST],
      hints: ['List the cash today and at the end of each of the three years.', 'Only changes are cash, until the last day.'],
      working: [
        { title: 'Needed for the three years', text: held.map(rupees).join(', ') },
        { title: 'Cash today and at the end of years 1 to 3', text: flows.map((x) => (x < 0 ? `−${rupees(-x)}` : rupees(x))).join(', ') },
        { title: 'Present value', text: `${[1, 2, 3].map((i) => `${at(flows, i) < 0 ? (i === 1 ? '−' : ' − ') : i === 1 ? '' : ' + '}${rupees(Math.abs(at(flows, i)))} × ${factorText(at(f, i - 1))}`).join('')} − ${rupees(-at(flows, 0))} = −${rupees(answer)}` },
      ],
      explanation: `Working capital comes back, but later and not in full. Waiting and loss together cost ${rupees(answer)} in money of today.`,
      answer,
      errors: keyed(rng, [
        err(cost(workingCapitalFlows(s, pct, 100)), 'Took the whole sum back at the end.', `Only ${back}% is recovered.`),
        err(near(at(held, 0) + at(held, 1) * at(f, 0) + at(held, 2) * at(f, 1) - ((at(held, 2) * back) / 100) * at(f, 2)), 'Put in the full need again before each year.', 'What was put in for one year is used for the next one too.'),
        err(near(at(held, 0) - ((at(held, 0) * back) / 100) * at(f, 2)), 'Left out the changes between the years.', 'The need moves with the sales.'),
        err(cost([0, at(flows, 0), at(flows, 1), at(flows, 2) + at(flows, 3)]), 'Put in the cash at the end of each year.', 'It has to be there when the year begins.'),
        err(-sum(flows), 'Did not discount.', 'Then only the loss at the end would count, and the waiting would be free.'),
      ], 3),
    };
  },
  check(q) {
    const [p, b] = percents(q) as [number, number];
    const [s, f] = [yearColumn(q, 'Sales'), yearColumn(q, 'Factor')];
    // What is held costs a year of discounting; the lost part costs its value on the last day.
    const lead = [1, ...f];
    return near((p / 100) * (sum(s.map((x, i) => x * (at(lead, i) - at(lead, i + 1)))) + at(s, 2) * (1 - b / 100) * at(f, 2)));
  },
});

// ---------------------------------------------------------------- c4

const lossFirst = figureTemplate({
  id: 'V01.tax-after-a-loss',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const a = rng.step(3_00_000, 6_00_000, 20_000);
    const b = rng.step(1_00_000, a - 1_00_000, 20_000);
    const p = a - b + rng.step(2_00_000, 6_00_000, 20_000);
    const tax = rng.pick(TAX);
    const answer = tidy(at(yearlyTax([-a, b, p], tax, 'wait'), 2));
    return {
      text: `${c.firm} was founded to make ${c.make} and has no other income. For tax, the project shows a loss of ${rupees(a)} in year 1, a profit of ${rupees(b)} in year 2 and a profit of ${rupees(p)} in year 3. The tax rate is ${tax}%. A loss that cannot be used is carried forward and set against the next profits. How much tax does year 3 bring?`,
      hints: ['How much of the loss does the profit of year 2 use up?'],
      working: [
        { title: 'Loss left after year 2', text: `${rupees(a)} − ${rupees(b)} = ${rupees(a - b)}` },
        { title: 'Taxed in year 3', text: `${rupees(p)} − ${rupees(a - b)} = ${rupees(p - a + b)}` },
        { title: 'Tax', text: `${tax}% of ${rupees(p - a + b)} = ${rupees(answer)}` },
      ],
      explanation: `The loss wipes out the tax of year 2 and a part of the tax of year 3. In a firm with other profits, it would have saved ${rupees(tidy((a * tax) / 100))} of tax already in year 1.`,
      answer,
      errors: keyed(rng, [
        err((p * tax) / 100, 'Forgot the loss that is left.', `The profit of year 2 used up only ${rupees(b)} of it.`),
        err(((p - a) * tax) / 100, 'Took the whole loss off in year 3.', 'A part of it was used up in year 2.'),
        err(((p + b) * tax) / 100, 'Taxed the profits of both years.', 'Year 2 pays no tax, and the loss is still larger than its profit.'),
        err(((p - b) * tax) / 100, 'Took off the profit of year 2 and not the loss that is left.', 'What is left is the loss less that profit.'),
        err(p - a + b, 'Gave the taxable profit and not the tax.', `The tax is ${tax}% of it.`),
      ], 2),
    };
  },
  check(q) {
    const [a = NaN, b = NaN, p = NaN] = amounts(q);
    return ((p + b - a) * at(percents(q), 0)) / 100;
  },
});

const twoFirms = figureTemplate({
  id: 'V01.a-loss-that-has-to-wait',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = pickLaunch(rng);
    const k = rng.pick([12, 14, 15, 16, 18]);
    const f = factorsOf(k, 3);
    const tax = rng.pick(TAX);
    const loss = rng.step(12, 40, 1) * 1_00_000;
    const share = rng.pick([40, 60]);
    const [p2, p3] = [tidy((loss * share) / 100), tidy(loss * rng.pick([1.5, 2]))];
    const saved = tidy((loss * tax) / 100);
    const [part2, part3] = [tidy((p2 * tax) / 100), tidy(((loss - p2) * tax) / 100)];
    const wait = part2 * at(f, 1) + part3 * at(f, 2);
    const answer = near(saved * at(f, 0) - wait);
    return {
      text: `Two firms plan the same project for ${c.make}. For tax, it brings a loss of ${rupees(loss)} in year 1, a profit of ${rupees(p2)} in year 2 and a profit of ${rupees(p3)} in year 3. ${c.firm} has large profits from other goods, so the loss saves tax at once. The other firm is new. It must carry the loss forward to the project’s own profits. The tax rate is ${tax}%. By how much is the project worth more to ${c.firm} than to the new firm, in money of today?`,
      tables: [factorTableOf(k, 3)],
      conventions: [TAX_NOW, 'Both firms discount at the same rate.', NEAREST],
      hints: [`Both firms save ${tax}% of the loss. When?`, 'In year 2 the new firm can use only as much of the loss as it earns.'],
      working: [
        { title: `${c.firm}`, text: `Tax saved in year 1: ${rupees(saved)} × ${factorText(at(f, 0))} = ${rupees(near(saved * at(f, 0)))}` },
        { title: 'New firm', text: `${rupees(part2)} in year 2 and ${rupees(part3)} in year 3: ${rupees(part2)} × ${factorText(at(f, 1))} + ${rupees(part3)} × ${factorText(at(f, 2))} = ${rupees(near(wait))}` },
        { title: 'Difference', text: rupees(answer) },
      ],
      explanation: `Both firms save ${rupees(saved)} in the end. The new firm waits for it, and the wait costs ${rupees(answer)}. So the same project can pay for one firm and not for another.`,
      answer,
      errors: keyed(rng, [
        err(near(saved * (at(f, 0) - at(f, 1))), 'Let the new firm use the whole loss in year 2.', `Its profit of year 2 is only ${rupees(p2)}.`),
        err(near(saved * (at(f, 0) - at(f, 2))), 'Let the new firm use the loss in year 3 only.', 'A part of it already saves tax in year 2.'),
        err(near(part3 * (at(f, 0) - at(f, 2))), 'Left out the wait for the part used in year 2.', 'That part comes a year late as well.'),
        err(near(saved * at(f, 0)), 'Gave the new firm no use of the loss at all.', 'It saves the same tax, but later.'),
        err(near((answer * 100) / tax), 'Compared the loss itself and not the tax on it.', `Only ${tax}% of the loss is saved as tax.`),
        err(near(saved - wait), 'Did not discount the saving of year 1.', 'It comes at the end of year 1, not today.'),
      ], 3),
    };
  },
  check(q) {
    const [loss = NaN, p2 = NaN] = amounts(q);
    const f = yearColumn(q, 'Factor');
    const left = loss - p2;
    return near((at(percents(q), 0) / 100) * (p2 * (at(f, 0) - at(f, 1)) + left * (at(f, 0) - at(f, 2))));
  },
});

const taxLater = figureTemplate({
  id: 'V01.tax-paid-a-year-later',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick([10, 12, 15]);
    const f = factorsOf(k, 4);
    const tax = rng.pick([25, 30, 40]);
    const dep = rng.step(2_00_000, 5_00_000, 20_000);
    const cost = dep * 3;
    const cash = dep + rng.step(1_00_000, 3_50_000, 10_000);
    const due = tidy(((cash - dep) * tax) / 100);
    const [now, late] = [at(f, 0) + at(f, 1) + at(f, 2), at(f, 1) + at(f, 2) + at(f, 3)];
    const value = (t: number, a: number) => near(cash * now - t * a - cost);
    const answer = value(due, late);
    if (answer < 0.04 * cost) return null;
    return {
      text: `${p.firm} can buy a ${p.one} for ${rupees(cost)}. It brings ${rupees(cash)} a year in cash, before tax, for 3 years and is then worthless. For tax, it is written off by equal amounts over the 3 years. The tax rate is ${tax}%. The tax on the profit of a year is paid **one year later**. What is the net present value?`,
      tables: [factorTableOf(k, 4)],
      conventions: [PAY, ADD_FACTORS, NEAREST],
      hints: ['The tax is the same in each year. At the ends of which years is it paid?'],
      working: [
        { title: 'Tax on the profit of a year', text: `${tax}% of (${rupees(cash)} − ${rupees(dep)}) = ${rupees(due)}` },
        { title: 'Cash profits, years 1 to 3', text: `${rupees(cash)} × ${factorText(now)} = ${rupees(near(cash * now))}` },
        { title: 'Tax, years 2 to 4', text: `${rupees(due)} × ${factorText(late)} = ${rupees(near(due * late))}` },
        { title: 'Net present value', text: `${rupees(near(cash * now))} − ${rupees(near(due * late))} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The last tax is paid in year 4, when the machine is gone. The delay is worth ${rupees(near(due * now - due * late))} to the firm.`,
      answer,
      errors: keyed(rng, [
        err(value(due, now), 'Paid the tax in the year of the profit.', 'It is due a year later.'),
        err(value(due, at(f, 1) + at(f, 2)), 'Stopped after year 3.', 'The tax on the profit of year 3 is paid in year 4.'),
        err(near(cash * now - ((cash * tax) / 100) * late - cost), 'Forgot depreciation.', 'It lowers the taxed profit.'),
        err(value(0, 0), 'Left out the tax.', 'It is paid later, but it is paid.'),
        err(near((cash - due) * late - cost), 'Moved the cash profits as well.', 'Only the tax comes later.'),
      ], 2),
    };
  },
  check(q) {
    const [cost = NaN, cash = NaN] = amounts(q);
    const f = yearColumn(q, 'Factor');
    const due = ((cash - cost / 3) * at(percents(q), 0)) / 100;
    return near(dot([cash, cash - due, cash - due, -due], f) - cost);
  },
});

export const flowTemplates: Template[] = [overheads, workers, lostSales, land, stockFlow, stockWorth, lossFirst, twoFirms, taxLater].map((t) => twoMarks(t as Template));
