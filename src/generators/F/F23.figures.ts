/**
 * F23 figure templates: stocks of material, work in progress by degree of completion, finished goods and debtors at cost
 * or at sales, creditors and outstanding costs, the safety margin, cash cost, and a second shift.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { averageMaterialPct, held, partDone, withMargin } from '@/engine/finance/workingCapital';
import type { Template } from '../api';
import {
  RUPEES, amounts, costTable, count, err, figureTemplate, grab, inYearOf, noted, percents, pickCalendar, pickCompany, pickGoods, price, rupees, span,
  twoMarks, val, whole, MONTHS_12, WEEKS,
} from './F23.shared';

const HALF = 'Material is put in at the start. Wages and overheads build up evenly, so units in progress are half done for these.';
const CASH_ONLY = 'Debtors are taken at the cost of the goods sold, not at the selling price.';

// ---------------------------------------------------------------- c1: material

const materialStock = figureTemplate({
  id: 'F23.stock-of-material',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g, cal] = [pickCompany(rng), pickGoods(rng), pickCalendar(rng)];
    const each = rng.step(400, 1500, 50);
    const units = each * cal.inYear;
    const [material, wages, overhead] = [rng.step(60, 180, 5), rng.step(25, 70, 5), rng.step(20, 60, 5)];
    const profit = rng.step(20, 60, 5);
    const n = cal === WEEKS ? rng.int(3, 9) : rng.int(2, 3);
    const answer = held(units * material, n, cal.inYear);
    return {
      text: `${f} plans to make and sell ${count(units)} ${g.many} next year. It keeps enough raw material in store for ${span(n, cal)}. How much money will be tied up in raw material?`,
      tables: [costTable([['Raw material', material], ['Wages', wages], ['Overheads', overhead], ['Profit', profit]], `Per ${g.one}`)],
      conventions: [cal.note],
      hints: ['Which cost has been spent on material that still lies in the store?'],
      working: [
        { title: 'Material used in a year', text: `${count(units)} × ${rupees(material)} = ${rupees(units * material)}` },
        { title: `Stock for ${span(n, cal)}`, text: `${rupees(units * material)} × ${n} ÷ ${cal.inYear} = ${rupees(answer)}` },
      ],
      explanation: `Material in store has only its own cost in it. ${span(n, cal).replace(/^./, (x) => x.toUpperCase())} of use comes to ${rupees(answer)}.`,
      answer,
      errors: [
        err(each * n * (material + wages + overhead), 'Valued the material at the total cost of the finished goods.', 'No wages or overheads have been spent on material that is still in the store.', true),
        err(each * n * (material + wages + overhead + profit), 'Valued the material at the selling price.', 'Stock of material is held at what the material cost.'),
        err(each * n * (material + wages), 'Added wages to the cost of material.', 'Wages are paid only once the material goes into production.'),
        err(each * material, `Took the use of a single ${cal.per.slice(0, -1)}.`, `The stock lasts for ${span(n, cal)}.`),
        err((units * material * n) / (cal === WEEKS ? 48 : 10), 'Divided the year wrongly.', `The year has ${cal.inYear} ${cal.per}.`),
      ],
    };
  },
  check: (q) => (grab(q, /sell ([\d,]+) /) * val(q, 'Raw material') * grab(q, /store for (\d+)/)) / inYearOf(q),
});

const twoMaterials = figureTemplate({
  id: 'F23.stock-of-two-materials',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickCompany(rng), pickGoods(rng)];
    const each = rng.step(500, 2000, 100);
    const [a, b] = [rng.step(50, 150, 5), rng.step(20, 90, 5)];
    const [m, n] = rng.pick([[2, 1], [1, 2], [3, 1], [1, 3], [2, 3], [3, 2]] as const);
    const [cm, cn] = rng.pick([[1, 2], [2, 1], [1, 1]] as const);
    const stock = each * (a * m + b * n);
    const credit = each * (a * cm + b * cn);
    const answer = stock - credit;
    if (answer < 0.2 * stock) return null;
    return {
      text: `${f} makes ${count(each * 12)} ${g.many} a year from two materials. The table shows how long each is kept in store and how long its supplier waits for payment. How much of ${f}’s own money is tied up in the two materials, after the credit of the suppliers?`,
      tables: [table(['Material', `Cost per ${g.one}`, 'Kept in store', 'Supplier’s credit'], [
        ['Material A', rupees(a), span(m, MONTHS_12), span(cm, MONTHS_12)],
        ['Material B', rupees(b), span(n, MONTHS_12), span(cn, MONTHS_12)],
      ])],
      conventions: [MONTHS_12.note, 'Purchases of the year equal the material used.'],
      hints: ['Work out a month’s use of each material first.', 'Each material has its own periods.'],
      working: [
        { title: 'Used in a month', text: `Material A ${count(each)} × ${rupees(a)} = ${rupees(each * a)}. Material B ${count(each)} × ${rupees(b)} = ${rupees(each * b)}` },
        { title: 'In store', text: `${rupees(each * a)} × ${m} + ${rupees(each * b)} × ${n} = ${rupees(stock)}` },
        { title: 'Owed to suppliers', text: `${rupees(each * a)} × ${cm} + ${rupees(each * b)} × ${cn} = ${rupees(credit)}` },
        { title: 'Own money', text: `${rupees(stock)} − ${rupees(credit)} = ${rupees(answer)}` },
      ],
      explanation: `The suppliers pay for ${rupees(credit)} of the stock. The company has to find the other ${rupees(answer)}.`,
      answer,
      errors: [
        err(stock, 'Left out the credit given by the suppliers.', 'Goods not yet paid for do not use the company’s own money.', true),
        err(credit, 'Stopped at the sum owed to suppliers.', 'That is the part the suppliers finance.'),
        err(stock + credit, 'Added the credit to the stock.', 'What is owed reduces the need for money.'),
        err(each * (a * n + b * m) - credit, 'Exchanged the storage periods of the two materials.', 'Each material is kept for its own period.'),
        err(each * (a + b) * ((m + n) / 2 - (cm + cn) / 2), 'Used the average period for both materials.', 'The dearer material weighs more, so a plain average of the periods is wrong.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const x = (s?: string) => Number(/\d[\d,]*/.exec(s ?? '')?.[0].replace(/,/g, ''));
    return rows.reduce((s, r) => s + (grab(q, /makes ([\d,]+) /) / 12) * x(r[1]) * (x(r[2]) - x(r[3])), 0);
  },
});

// ---------------------------------------------------------------- c2: work in progress

const wip = figureTemplate({
  id: 'F23.work-in-progress-half-done',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g, cal] = [pickCompany(rng), pickGoods(rng), pickCalendar(rng)];
    const each = rng.step(400, 1600, 100);
    const [material, wages, overhead] = [rng.step(60, 200, 10), rng.step(30, 90, 10), rng.step(20, 80, 10)];
    const n = cal === WEEKS ? rng.int(2, 4) : rng.pick([0.5, 1, 2]);
    const conv = wages + overhead;
    const answer = each * n * partDone(material, conv, 100, 50);
    if (!whole(each * n)) return null;
    return {
      text: `${f} makes ${count(each * cal.inYear)} ${g.many} a year. Each spends ${span(n, cal)} in production. What is the average value of work in progress?`,
      tables: [costTable([['Raw material', material], ['Wages', wages], ['Overheads', overhead]], `Per ${g.one}`)],
      conventions: [HALF, cal.note, 'Overheads leave out depreciation.'],
      hints: ['How many units are in the works at any time?', 'How much has been spent on each of them so far?'],
      working: [
        { title: 'Units in progress', text: `${count(each * cal.inYear)} × ${n} ÷ ${cal.inYear} = ${count(each * n)}` },
        { title: 'Cost so far of each', text: `${rupees(material)} + 50% of (${rupees(wages)} + ${rupees(overhead)}) = ${price(material + conv / 2)}` },
        { title: 'Work in progress', text: `${count(each * n)} × ${price(material + conv / 2)} = ${rupees(answer)}` },
      ],
      explanation: 'Some units have just begun and others are nearly done. On average each has all its material and half its wages and overheads.',
      answer,
      errors: [
        err(each * n * (material + conv), 'Took the units in progress as finished.', 'Wages and overheads are only half spent on them, on average.', true),
        err((each * n * (material + conv)) / 2, 'Took half of the material as well.', 'All the material goes in at the start.'),
        err(each * n * material, 'Counted the material only.', 'Some wages and overheads have been spent too.'),
        err(each * n * (material + wages / 2), 'Left out the overheads.', 'Overheads build up on the units just as wages do.'),
        err(each * n * (material + conv / 2) * 2, 'Doubled the units in progress.', 'The degree of completion is in the cost per unit already.'),
      ],
    };
  },
  check: (q) => {
    const n = /spends half a/.test(q.prompt.text) ? 0.5 : grab(q, /spends (\d+) /);
    return ((grab(q, /makes ([\d,]+) /) * n) / inYearOf(q)) * (val(q, 'Raw material') + 0.5 * (val(q, 'Wages') + val(q, 'Overheads')));
  },
});

const wipStaged = figureTemplate({
  id: 'F23.work-in-progress-with-later-material',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickCompany(rng), pickGoods(rng)];
    const each = rng.step(500, 2000, 100);
    const [main, extra] = [rng.step(60, 160, 10), rng.step(20, 80, 10)];
    const conv = rng.step(40, 140, 10);
    const start = rng.pick([40, 50, 60, 70, 80]);
    const n = rng.pick([1, 2, 0.5]);
    const pct = averageMaterialPct(start);
    const unit = main + partDone(extra, conv, pct, 50);
    const answer = each * n * unit;
    if (!whole(each * n, answer)) return null;
    const u = each * n;
    return {
      text: `${f} makes ${count(each * 12)} ${g.many} a year, and each is in process for ${span(n, MONTHS_12)}. The main material goes in at the start. Of the second material, ${start}% goes in at the start and the rest evenly through the process. What is the average value of work in progress?`,
      tables: [costTable([['Main material', main], ['Second material', extra], ['Wages and overheads, without depreciation', conv]], `Per ${g.one}`)],
      conventions: [MONTHS_12.note, 'Wages and overheads build up evenly through the process.'],
      hints: ['On average a unit is half way through.', `So how much of the ${100 - start}% has gone in?`],
      working: [
        { title: 'Units in progress', text: `${count(each * 12)} × ${n} ÷ 12 = ${count(u)}` },
        { title: 'Second material so far', text: `${start}% + half of ${100 - start}% = ${pct}%, or ${price((extra * pct) / 100)}` },
        { title: 'Cost so far of each unit', text: `${rupees(main)} + ${price((extra * pct) / 100)} + ${rupees(conv / 2)} = ${price(unit)}` },
        { title: 'Work in progress', text: `${count(u)} × ${price(unit)} = ${rupees(answer)}` },
      ],
      explanation: `What goes in at the start is there in full. What goes in evenly is there by half, so the second material is ${pct}% complete.`,
      answer,
      errors: [
        err(u * (main + extra + conv / 2), 'Took all the second material as put in.', `Only ${start}% goes in at the start.`, true),
        err(u * (main + (extra * start) / 100 + conv / 2), 'Counted only the second material put in at the start.', 'Half of the rest has gone in by the middle of the process.'),
        err(u * (main + extra / 2 + conv / 2), 'Took the second material as half put in.', 'A part of it is there from the start.'),
        err(u * (main + (extra * pct) / 100 + conv), 'Took wages and overheads as fully spent.', 'They are half spent on an average unit.'),
        err((u * (main + extra + conv)) / 2, 'Took half of every cost.', 'The main material is there in full from the start.'),
      ],
    };
  },
  check: (q) => {
    const n = /process for half/.test(q.prompt.text) ? 0.5 : grab(q, /process for (\d+)/);
    const s = percents(q)[0] as number;
    return ((grab(q, /makes ([\d,]+) /) * n) / 12) * (val(q, 'Main material') + (val(q, 'Second material') * (100 + s)) / 200 + val(q, 'Wages and overheads, without depreciation') / 2);
  },
});

// ---------------------------------------------------------------- c3: finished goods and debtors

const finished = figureTemplate({
  id: 'F23.stock-of-finished-goods',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g, cal] = [pickCompany(rng), pickGoods(rng), pickCalendar(rng)];
    const each = rng.step(300, 1500, 50);
    const [material, wages, works, selling] = [rng.step(60, 180, 10), rng.step(30, 90, 5), rng.step(20, 60, 5), rng.step(10, 45, 5)];
    const profit = rng.step(20, 70, 10);
    const n = cal === WEEKS ? rng.int(2, 6) : rng.int(1, 2);
    const made = material + wages + works;
    const answer = each * n * made;
    return {
      text: `${f} makes and sells ${count(each * cal.inYear)} ${g.many} a year. Finished goods stay in the warehouse for ${span(n, cal)} before they are sold. How much money is tied up in finished goods?`,
      tables: [costTable([['Raw material', material], ['Wages', wages], ['Works and office overheads', works], ['Selling overheads', selling], ['Profit', profit]], `Per ${g.one}`)],
      conventions: [cal.note, 'All costs are cash costs. Selling overheads are spent when the goods are sold.'],
      hints: ['What has been spent on goods that are made but not yet sold?'],
      working: [
        { title: 'Cost of a unit in the warehouse', text: `${rupees(material)} + ${rupees(wages)} + ${rupees(works)} = ${rupees(made)}` },
        { title: 'Units held', text: `${count(each * cal.inYear)} × ${n} ÷ ${cal.inYear} = ${count(each * n)}` },
        { title: 'Finished goods', text: `${count(each * n)} × ${rupees(made)} = ${rupees(answer)}` },
      ],
      explanation: 'The goods carry the cost of making them. Selling overheads and profit come only with the sale.',
      answer,
      errors: [
        err(each * n * (made + selling), 'Added the selling overheads.', 'They are not spent until the goods are sold.', true),
        err(each * n * (made + selling + profit), 'Valued the stock at the selling price.', 'Goods not yet sold have earned no profit.'),
        err(each * n * (material + wages), 'Left out the overheads of making the goods.', 'Works and office overheads have been spent on them.'),
        err(each * n * material, 'Counted the material only.', 'Finished goods have wages and overheads in them as well.'),
      ],
    };
  },
  check: (q) => ((val(q, 'Raw material') + val(q, 'Wages') + val(q, 'Works and office overheads')) * grab(q, /sells ([\d,]+) /) * grab(q, /warehouse for (\d+)/)) / inYearOf(q),
});

const debtorsCost = figureTemplate({
  id: 'F23.debtors-at-cost',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g, cal] = [pickCompany(rng), pickGoods(rng), pickCalendar(rng)];
    const each = rng.step(400, 2000, 100);
    const cash = rng.pick([10, 20, 25, 30, 40]);
    const [cost, profit] = [rng.step(100, 300, 10), rng.step(20, 80, 10)];
    const n = cal === WEEKS ? rng.int(4, 8) : rng.int(1, 3);
    const atCost = rng.bool();
    const rate = atCost ? cost : cost + profit;
    const answer = (each * n * (100 - cash) * rate) / 100;
    if (!whole(answer)) return null;
    return {
      text: `${f} expects to sell ${count(each * cal.inYear)} ${g.many} next year. ${cash}% of them are sold for cash, and other customers pay after ${span(n, cal)}. What figure for debtors belongs in the estimate of working capital?`,
      tables: [costTable([['Total cost', cost], ['Profit', profit], ['Selling price', cost + profit]], `Per ${g.one}`)],
      conventions: [atCost ? CASH_ONLY : 'Debtors are taken at the selling price of the goods.', cal.note],
      hints: ['Only credit sales leave a debt.', 'Read how debtors are to be valued.'],
      working: [
        { title: 'Units sold on credit in the period', text: `${count(each * cal.inYear)} × ${100 - cash}% × ${n} ÷ ${cal.inYear} = ${count((each * n * (100 - cash)) / 100)}` },
        { title: 'Debtors', text: `${count((each * n * (100 - cash)) / 100)} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: atCost ? 'At cost, the figure shows the money really spent on goods that customers have not yet paid for.' : 'At the selling price, the figure is what customers owe, with the profit in it.',
      answer,
      errors: [
        err((answer / rate) * (atCost ? cost + profit : cost), atCost ? 'Valued the debtors at the selling price.' : 'Valued the debtors at cost.', atCost ? 'The question asks for debtors at cost.' : 'The question asks for debtors at the selling price.', true),
        err(each * n * rate, 'Took all sales as credit sales.', `${cash}% of the goods are sold for cash and leave no debt.`),
        err((each * n * cash * rate) / 100, 'Took the share sold for cash.', 'Debtors come from the goods sold on credit.'),
        err((answer / rate) * profit, 'Took the profit in place of the value of the goods.', 'The profit is only the gap between cost and selling price.'),
      ],
    };
  },
  check: (q) => ((grab(q, /sell ([\d,]+) /) * (100 - (percents(q)[0] as number))) / 100) * (grab(q, /pay after (\d+)/) / inYearOf(q)) * val(q, /at the cost/.test(q.conventions.join(' ')) ? 'Total cost' : 'Selling price'),
});

const homeAndExport = figureTemplate({
  id: 'F23.debtors-at-home-and-abroad',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const gp = rng.pick([20, 25, 30, 40]);
    const less = rng.pick([5, 10]);
    if (gp <= less) return null;
    const base = rng.step(200_000, 600_000, 20_000);
    const home = base * 12;
    const share = rng.pick([1, 2, 3]);
    const exportAtHome = (base * 12 * share) / 4;
    const exports = (exportAtHome * (100 - less)) / 100;
    const [m, n] = rng.pick([[1, 3], [1, 2], [2, 3], [2, 4]] as const);
    const cost = (x: number) => (x * (100 - gp)) / 100;
    const answer = (cost(home) * m + cost(exportAtHome) * n) / 12;
    if (!whole(answer, exports, exports / 12)) return null;
    const sales = (home * m + exports * n) / 12;
    return {
      text: `${f} earns a gross profit of ${gp}% on its home sales. Exports are the same goods, sold at ${less}% below the home price. What is the total for debtors, taken at the cost of the goods sold?`,
      tables: [table(['Sales', 'For the year', 'Credit'], [['Home', rupees(home), span(m, MONTHS_12)], ['Export', rupees(exports), span(n, MONTHS_12)]])],
      conventions: [MONTHS_12.note, 'All sales are on credit. The rate of gross profit is a percentage of sales.'],
      hints: ['What would the exported goods have fetched at the home price?', 'Cost is the same for a unit, wherever it is sold.'],
      working: [
        { title: 'Exports at the home price', text: `${rupees(exports)} ÷ ${100 - less}% = ${rupees(exportAtHome)}` },
        { title: 'Cost of the goods', text: `Home ${100 - gp}% of ${rupees(home)} = ${rupees(cost(home))}. Export ${100 - gp}% of ${rupees(exportAtHome)} = ${rupees(cost(exportAtHome))}` },
        { title: 'Debtors at cost', text: `${rupees(cost(home))} × ${m} ÷ 12 + ${rupees(cost(exportAtHome))} × ${n} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `The lower export price cuts the profit, not the cost. So the cost of exports is ${100 - gp}% of what the goods would fetch at home.`,
      answer,
      errors: [
        err((cost(home) * m + cost(exports) * n) / 12, 'Took the home rate of profit for exports.', `Exports are sold ${less}% cheaper, so they earn a lower rate of profit.`, true),
        err(sales, 'Valued the debtors at the selling price.', 'The question asks for the cost of the goods.'),
        err((cost(home) * n + cost(exportAtHome) * m) / 12, 'Exchanged the two credit periods.', `Home customers take ${span(m, MONTHS_12)}, and buyers abroad ${span(n, MONTHS_12)}.`),
        err(((cost(home) + cost(exportAtHome)) * m) / 12, 'Used the home credit period for all sales.', `Buyers abroad take ${span(n, MONTHS_12)}.`),
        err((home * m * (100 - gp)) / 1200, 'Left out the exports.', 'Buyers abroad owe money as well.'),
      ],
    };
  },
  check: (q) => {
    const [gp, less] = percents(q) as [number, number];
    return ((val(q, 'Home') * val(q, 'Home', 2) + (val(q, 'Export') / (1 - less / 100)) * val(q, 'Export', 2)) * (1 - gp / 100)) / 12;
  },
});

const profitInDebtors = figureTemplate({
  id: 'F23.profit-inside-debtors',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const monthly = rng.step(150_000, 900_000, 10_000);
    const gp = rng.pick([15, 20, 25, 30, 40]);
    const credit = rng.pick([60, 70, 75, 80, 90]);
    const n = rng.int(2, 3);
    const debtors = (monthly * credit * n) / 100;
    const answer = (debtors * gp) / 100;
    if (!whole(debtors, answer)) return null;
    return {
      text: `${f} sells ${rupees(monthly * 12)} a year, ${credit}% of it on credit of ${n} months. Its profit is ${gp}% of sales. By how much does the estimate of working capital fall if debtors are taken at cost and not at the selling price?`,
      conventions: [MONTHS_12.note],
      hints: ['The two figures differ by the profit in the debts.'],
      working: [
        { title: 'Debtors at the selling price', text: `${rupees(monthly * 12)} × ${credit}% × ${n} ÷ 12 = ${rupees(debtors)}` },
        { title: 'Profit in them', text: `${gp}% of ${rupees(debtors)} = ${rupees(answer)}` },
      ],
      explanation: `Customers owe ${rupees(debtors)}, but the goods cost only ${rupees(debtors - answer)}. The other ${rupees(answer)} is profit, on which no money has been spent.`,
      answer,
      errors: [
        err((debtors * gp) / (100 + gp), 'Took the profit as a percentage of cost.', 'It is stated as a percentage of sales.', true),
        err((monthly * n * gp) / 100, 'Took all sales as credit sales.', `Only ${credit}% of the sales leave a debt.`),
        err(debtors - answer, 'Gave the debtors at cost.', 'The question asks for the fall, which is the profit in the debts.'),
        err(answer / n, 'Took the credit sales of one month.', `${n} months of credit sales are unpaid at any time.`),
        err((debtors * gp) / (100 - gp), 'Added the profit to the debtors once more.', 'The debtors at the selling price have the profit in them already.'),
      ],
    };
  },
  check: (q) => {
    const [credit, gp] = percents(q) as [number, number];
    return ((((amounts(q)[0] as number) * credit) / 100) * (grab(q, /credit of (\d+)/) / 12) * gp) / 100;
  },
});

// ---------------------------------------------------------------- c4: what others wait for

const lag = figureTemplate({
  id: 'F23.wages-and-overheads-outstanding',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickCompany(rng), pickGoods(rng)];
    const each = rng.step(400, 1800, 100);
    const [wages, overhead, dep] = [rng.step(30, 100, 10), rng.step(40, 110, 10), rng.step(10, 30, 5)];
    const [a, b] = rng.pick([[0.5, 1], [0.5, 2], [1, 2], [1, 0.5]] as const);
    const answer = each * (wages * a + (overhead - dep) * b);
    if (!whole(answer)) return null;
    return {
      text: `${f} makes ${count(each * 12)} ${g.many} a year. Wages are paid ${span(a, MONTHS_12)} in arrears, and overheads ${span(b, MONTHS_12)} in arrears. What is the total outstanding for wages and overheads at any time?`,
      tables: [costTable([['Wages', wages], [`Overheads, with ${rupees(dep)} of depreciation`, overhead]], `Per ${g.one}`)],
      conventions: [MONTHS_12.note],
      hints: ['Is every part of the overheads paid in cash?'],
      working: [
        { title: 'Wages', text: `${count(each)} a month × ${rupees(wages)} × ${a} = ${rupees(each * wages * a)}` },
        { title: 'Overheads paid in cash', text: `${count(each)} × (${rupees(overhead)} − ${rupees(dep)}) × ${b} = ${rupees(each * (overhead - dep) * b)}` },
        { title: 'Outstanding', text: `${rupees(each * wages * a)} + ${rupees(each * (overhead - dep) * b)} = ${rupees(answer)}` },
      ],
      explanation: 'The workers and those who supply power and services wait for their money, and so finance a part of the stocks. Depreciation is owed to nobody.',
      answer,
      errors: [
        err(each * (wages * a + overhead * b), 'Counted depreciation as outstanding.', 'Depreciation is never paid to anyone, so it cannot be owed.', true),
        err(each * (wages * b + (overhead - dep) * a), 'Exchanged the two periods.', 'Each cost has its own time of payment.'),
        err(each * (overhead - dep) * b, 'Left out the wages.', 'Workers are paid in arrears too.'),
        err(each * (wages + overhead - dep), 'Took both as one month in arrears.', 'The periods are given and differ.'),
        err(each * (wages * a + (overhead + dep) * b), 'Added depreciation to the overheads.', 'The overheads include it already, and it has to come out.'),
      ],
    };
  },
  check: (q) => {
    const span1 = (re: RegExp) => (re.exec(q.prompt.text)?.[1] === 'half a' ? 0.5 : grab(q, re));
    const row = q.prompt.tables?.[0]?.rows[1]?.[0] ?? '';
    const overhead = val(q, row) - Number(/₹ (\d+)/.exec(row)?.[1]);
    return (grab(q, /makes ([\d,]+) /) / 12) * (val(q, 'Wages') * span1(/paid (half a|\d+) month/) + overhead * span1(/overheads (half a|\d+) month/));
  },
});

const creditors = figureTemplate({
  id: 'F23.creditors-when-stock-changes',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const monthly = rng.step(60_000, 300_000, 6000);
    const change = rng.pick([-1, 1]) * 12 * rng.step(3000, 15_000, 500);
    const opening = rng.step(180_000, 400_000, 6000);
    const n = rng.pick([1, 2, 3]);
    const cash = rng.pick([0, 10, 20, 25]);
    const used = monthly * 12;
    const bought = used + change;
    const answer = (bought * n * (100 - cash)) / 1200;
    if (!whole(answer) || Math.abs(change) < 0.03 * used) return null;
    return {
      text: `${f} will use raw material of ${rupees(used)} next year. ${cash === 0 ? 'All its material is bought on credit' : `It buys ${cash}% of its material for cash and the rest on credit`}, and suppliers wait ${span(n, MONTHS_12)}. What is the average sum owed to them?`,
      tables: [table(['Stock of raw material', 'Amount'], [['At the start of the year', rupees(opening)], ['At the end of the year', rupees(opening + change)]])],
      conventions: ['Purchases are spread evenly over the 12 months of the year.'],
      hints: ['Suppliers are paid for what is bought, not for what is used.'],
      working: [
        { title: 'Purchases', text: `${rupees(used)} + ${rupees(opening + change)} − ${rupees(opening)} = ${rupees(bought)}` },
        { title: 'Creditors', text: `${rupees(bought)}${cash === 0 ? '' : ` × ${100 - cash}%`} × ${n} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `Stock ${change > 0 ? 'rises' : 'falls'}, so the year’s purchases are ${rupees(Math.abs(change))} ${change > 0 ? 'more' : 'less'} than its use.`,
      answer,
      errors: [
        err((used * n * (100 - cash)) / 1200, 'Worked from the material used.', 'The debt to suppliers comes from purchases, which differ when stock changes.', true),
        err(((used - change) * n * (100 - cash)) / 1200, 'Moved the change in stock the wrong way.', 'Purchases are use plus closing stock less opening stock.'),
        err((bought * n * cash) / 1200, 'Took the share bought for cash.', 'Only purchases on credit are owed for.'),
        err((bought * n) / 12, 'Took all purchases as credit purchases.', `${cash}% of the material is paid for at once.`),
        err(((used + opening + change) * n * (100 - cash)) / 1200, 'Left out the opening stock.', 'Material already in store does not have to be bought.'),
        err((bought * (n + 1) * (100 - cash)) / 1200, 'Counted a month too many.', `Suppliers wait ${span(n, MONTHS_12)}.`),
      ],
    };
  },
  check: (q) => {
    const bought = (amounts(q)[0] as number) + val(q, 'At the end of the year') - val(q, 'At the start of the year');
    return (bought * (100 - (percents(q)[0] ?? 0)) * grab(q, /wait (\d+)/)) / 1200;
  },
});

// ---------------------------------------------------------------- c5: the statement, cash and the margin

const net = figureTemplate({
  id: 'F23.net-working-capital-with-margin',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const k = (a: number, b: number) => 1000 * rng.int(a, b);
    const [raw, wipValue, goods, debtors, cash] = [k(60, 200), k(20, 90), k(60, 240), k(100, 400), k(10, 60)];
    const [creditorsDue, wages, overheads] = [k(50, 180), k(5, 40), k(8, 50)];
    const pct = rng.pick([5, 10, 12, 15, 20]);
    const current = raw + wipValue + goods + debtors + cash;
    const owed = creditorsDue + wages + overheads;
    const base = current - owed;
    const answer = withMargin(base, pct, 'net');
    if (base < 0.3 * current) return null;
    return {
      text: `The figures below are the average balances that ${f} expects next year. It wants to add ${pct}% to net working capital for contingencies. How much working capital should it arrange?`,
      tables: [table(['Average balance', 'Amount'], [
        ['Raw material', rupees(raw)], ['Creditors for material', rupees(creditorsDue)], ['Work in progress', rupees(wipValue)], ['Finished goods', rupees(goods)],
        ['Wages outstanding', rupees(wages)], ['Debtors', rupees(debtors)], ['Overheads outstanding', rupees(overheads)], ['Cash', rupees(cash)],
      ])],
      hints: ['Sort the list into what the company holds and what it owes.'],
      working: [
        { title: 'Current assets', text: `${[raw, wipValue, goods, debtors, cash].map(rupees).join(' + ')} = ${rupees(current)}` },
        { title: 'Current liabilities', text: `${[creditorsDue, wages, overheads].map(rupees).join(' + ')} = ${rupees(owed)}` },
        { title: 'Net working capital', text: `${rupees(current)} − ${rupees(owed)} = ${rupees(base)}` },
        { title: 'With the margin', text: `${rupees(base)} × ${100 + pct}% = ${rupees(answer)}` },
      ],
      explanation: `The need is ${rupees(base)}, and ${rupees(answer - base)} is added for what cannot be foreseen.`,
      answer,
      errors: [
        err((current * (100 + pct)) / 100 - owed, 'Added the margin to current assets.', 'The question puts it on net working capital.', true),
        err(base, 'Left out the margin.', `The company wants ${pct}% more than the bare need.`),
        err((current * (100 + pct)) / 100, 'Left out the current liabilities.', 'Suppliers and workers finance part of the current assets.'),
        err(((base - cash) * (100 + pct)) / 100, 'Left out the cash balance.', 'Cash kept in hand has to be financed as well.'),
        err(((base + 2 * wages) * (100 + pct)) / 100, 'Took outstanding wages as an asset.', 'Wages not yet paid are owed to the workers.'),
      ],
    };
  },
  check: (q) => (((['Raw material', 'Work in progress', 'Finished goods', 'Debtors', 'Cash'].reduce((s, l) => s + val(q, l), 0) - val(q, 'Creditors for material') - val(q, 'Wages outstanding') - val(q, 'Overheads outstanding')) * (100 + (percents(q)[0] as number))) / 100),
});

const shareOfTotal = figureTemplate({
  id: 'F23.margin-as-a-share-of-the-total',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const pct = rng.pick([10, 15, 20, 25]);
    const total = rng.step(400_000, 2_000_000, 20_000);
    const base = (total * (100 - pct)) / 100;
    const owed = rng.step(100_000, 400_000, 5000);
    const cash = rng.bool();
    const what = cash ? 'cash balance' : 'safety margin';
    const asks = rng.bool();
    const answer = asks ? total : total - base;
    if (!whole(base)) return null;
    return {
      text: `${f} estimates its current assets, ${cash ? 'without cash' : 'without any margin'}, at ${rupees(base + owed)} and its current liabilities at ${rupees(owed)}. It wants a ${what} equal to ${pct}% of its total working capital, counted with that ${cash ? 'cash' : 'margin'}. ${asks ? 'How much working capital does it need in all?' : `How large must the ${what} be?`}`,
      hints: [`If the ${cash ? 'cash' : 'margin'} is ${pct}% of the total, what percentage is the rest?`],
      working: [
        { title: `Before the ${cash ? 'cash' : 'margin'}`, text: `${rupees(base + owed)} − ${rupees(owed)} = ${rupees(base)}` },
        { title: 'Total', text: `${rupees(base)} is ${100 - pct}% of the total, so the total is ${rupees(base)} ÷ ${100 - pct}% = ${rupees(total)}` },
        ...(asks ? [] : [{ title: `The ${what}`, text: `${rupees(total)} − ${rupees(base)} = ${rupees(answer)}` }]),
      ],
      explanation: `Check: ${pct}% of ${rupees(total)} is ${rupees(total - base)}, and ${rupees(base)} + ${rupees(total - base)} = ${rupees(total)}.`,
      answer,
      errors: asks
        ? [
            err((base * (100 + pct)) / 100, `Added ${pct}% of the sum before the ${cash ? 'cash' : 'margin'}.`, `The ${pct}% is a share of the total, which is a larger figure.`, true),
            err(base, `Left out the ${what}.`, 'It is part of the working capital needed.'),
            err(((base + owed) * 100) / (100 - pct), 'Left out the current liabilities.', 'Working capital here is net of what the company owes.'),
            err(((base + owed) * 100) / (100 - pct) - owed, `Worked the ${cash ? 'cash' : 'margin'} on current assets.`, 'It is a share of working capital, which is net of current liabilities.'),
          ]
        : [
            err((base * pct) / 100, `Took ${pct}% of the sum before the ${cash ? 'cash' : 'margin'}.`, `The ${pct}% is a share of the total, which is a larger figure.`, true),
            err(((base + owed) * pct) / 100, `Took ${pct}% of current assets.`, 'It is a share of working capital, which is net of current liabilities.'),
            err(((base + owed) * pct) / (100 - pct), 'Left out the current liabilities.', 'Working capital here is net of what the company owes.'),
            err((base * pct) / (100 + pct), 'Took the sum given as if the margin were already in it.', `The ${rupees(base)} is before the ${cash ? 'cash' : 'margin'}.`),
          ],
    };
  },
  check: (q) => {
    const [assets, owed] = amounts(q) as [number, number];
    const total = ((assets - owed) * 100) / (100 - (percents(q)[0] as number));
    return /in all\?/.test(q.prompt.text) ? total : total - assets + owed;
  },
});

const wholeStatement = figureTemplate({
  id: 'F23.net-need-from-unit-costs',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickCompany(rng), pickGoods(rng)];
    const each = rng.step(500, 2000, 100);
    const [material, conv, profit] = [rng.step(60, 160, 10), rng.step(40, 120, 10), rng.step(20, 60, 10)];
    const [r, w, d, c] = [rng.int(1, 2), rng.pick([0.5, 1]), rng.int(1, 3), rng.int(1, 2)];
    const cost = material + conv;
    const cash = 1000 * rng.int(10, 40);
    const parts = [each * r * material, each * w * (material + conv / 2), each * cost, each * d * cost, each * c * material] as const;
    const answer = parts[0] + parts[1] + parts[2] + parts[3] - parts[4] + cash;
    if (!whole(answer, parts[1])) return null;
    return {
      text: `${f} makes and sells ${count(each * 12)} ${g.many} a year, all on credit. What is the net working capital needed, with a cash balance of ${rupees(cash)}?`,
      tables: [
        costTable([['Raw material', material], ['Wages and overheads', conv], ['Profit', profit]], `Per ${g.one}`),
        table(['Period', 'Time'], [['Material in store', span(r, MONTHS_12)], ['In production', span(w, MONTHS_12)], ['Finished goods in store', '1 month'], ['Credit to customers', span(d, MONTHS_12)], ['Credit from suppliers', span(c, MONTHS_12)]]),
      ],
      conventions: [HALF, CASH_ONLY, 'Wages and overheads are paid as they arise. They include no depreciation.', MONTHS_12.note],
      hints: [`Start with a month’s output, ${count(each)} units.`, 'Give each stage the cost spent up to that point.'],
      working: [
        { title: 'Material in store', text: `${count(each)} × ${r} × ${rupees(material)} = ${rupees(parts[0])}` },
        { title: 'Work in progress', text: `${count(each)} × ${w} × ${price(material + conv / 2)} = ${rupees(parts[1])}` },
        { title: 'Finished goods and debtors', text: `${count(each)} × ${1 + d} × ${rupees(cost)} = ${rupees(parts[2] + parts[3])}` },
        { title: 'Less creditors', text: `${count(each)} × ${c} × ${rupees(material)} = ${rupees(parts[4])}` },
        { title: 'Net need', text: `${rupees(parts[0])} + ${rupees(parts[1])} + ${rupees(parts[2] + parts[3])} + ${rupees(cash)} − ${rupees(parts[4])} = ${rupees(answer)}` },
      ],
      explanation: 'Each stage holds more cost than the one before it. Suppliers’ credit is taken off, and the cash to be kept is added.',
      answer,
      errors: [
        err(answer + each * d * profit, 'Took debtors at the selling price.', 'The question asks for debtors at cost.', true),
        err(answer + (each * w * conv) / 2, 'Took work in progress at full cost.', 'It is only half done for wages and overheads.'),
        err(answer + parts[4], 'Left out the credit from suppliers.', 'It reduces the money the company has to find.'),
        err(answer - cash, 'Left out the cash balance.', 'It is part of the money the company needs.'),
        err(answer - parts[2], 'Left out the finished goods.', 'They lie in store for a month before the sale.'),
        err(answer - (each * w * material) / 2, 'Took material in progress as half put in.', 'All the material goes in at the start.'),
      ],
    };
  },
  check: (q) => {
    const m = grab(q, /sells ([\d,]+) /) / 12;
    const t = (l: string) => (/half/.test(q.prompt.tables?.[1]?.rows.find((r) => r[0] === l)?.[1] ?? '') ? 0.5 : val(q, l));
    const [a, b] = [val(q, 'Raw material'), val(q, 'Wages and overheads')];
    // Rupee by rupee: how long each cost is tied up.
    const material = t('Material in store') + t('In production') + t('Finished goods in store') + t('Credit to customers') - t('Credit from suppliers');
    return m * (a * material + b * (t('In production') / 2 + t('Finished goods in store') + t('Credit to customers'))) + (amounts(q)[0] as number);
  },
});

// ---------------------------------------------------------------- c6: total cost and cash cost

const cashCostUnit = figureTemplate({
  id: 'F23.debtors-on-cash-cost',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const m = (a: number, b: number) => 1200 * rng.int(a, b) * 5;
    const [material, wages, works, dep, selling, profit] = [m(60, 160), m(30, 90), m(20, 60), m(8, 25), m(10, 30), m(20, 60)];
    const n = rng.int(1, 3);
    const paid = material + wages + works - dep + selling;
    const answer = (paid * n) / 12;
    return {
      text: `${f} sells all its output on credit of ${span(n, MONTHS_12)}. What should debtors be on a cash cost basis?`,
      tables: [table(['Figures of the year', 'Amount'], [
        ['Material used', rupees(material)], ['Wages', rupees(wages)], [`Works and office overheads, with depreciation of ${rupees(dep)}`, rupees(works)], ['Selling overheads', rupees(selling)], ['Profit', rupees(profit)],
      ])],
      conventions: ['Cash cost leaves out profit and every cost that needs no payment. Stocks do not change in the year.', MONTHS_12.note],
      hints: ['Go down the list and ask of each line: does money leave the company?'],
      working: [
        { title: 'Cash cost of sales', text: `${rupees(material)} + ${rupees(wages)} + (${rupees(works)} − ${rupees(dep)}) + ${rupees(selling)} = ${rupees(paid)}` },
        { title: 'Debtors', text: `${rupees(paid)} × ${n} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: 'Selling overheads have been spent by the time of the sale, so they count. Depreciation and profit take no money.',
      answer,
      errors: [
        err(((paid + dep) * n) / 12, 'Kept depreciation in the cost.', 'No money is paid out for it, so it ties up no cash.', true),
        err(((paid - selling) * n) / 12, 'Left out the selling overheads.', 'They have been spent on goods that are sold.'),
        err(((paid + dep + profit) * n) / 12, 'Valued the debtors at the selling price.', 'Cash cost has neither profit nor depreciation in it.'),
        err(((paid - dep) * n) / 12, 'Took off depreciation twice.', 'It is part of the overheads once only.'),
        err(((paid + profit) * n) / 12, 'Took off depreciation but kept the profit.', 'The profit in a debt is not money the company has spent.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const label = rows[2]?.[0] ?? '';
    const dep = Number(/₹ ([\d,]+)/.exec(label)?.[1]?.replace(/,/g, ''));
    return ((val(q, 'Material used') + val(q, 'Wages') + val(q, label) + val(q, 'Selling overheads') - dep) * grab(q, /credit of (\d+) month/)) / 12;
  },
});

const twoBases = figureTemplate({
  id: 'F23.total-cost-against-cash-cost',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const dep = 12_000 * rng.int(5, 20);
    const profit = 12_000 * rng.int(20, 60);
    const cost = 12_000 * rng.int(100, 260);
    const [s, d] = rng.pick([[1, 2], [1, 3], [2, 1], [2, 3], [1.5, 2]] as const);
    const answer = (dep * (s + d) + profit * d) / 12;
    if (!whole(answer)) return null;
    return {
      text: `${f} first estimates its working capital with finished goods at total cost and debtors at the selling price. It then works again on a cash cost basis. By how much does the second estimate fall short of the first?`,
      tables: [table(['Figures of the year', 'Amount'], [['Cash cost of goods made and sold', rupees(cost)], ['Depreciation', rupees(dep)], ['Profit', rupees(profit)], ['Sales, all on credit', rupees(cost + dep + profit)]])],
      conventions: [`Finished goods are held for ${s === 1 ? '1 month' : `${s} months`}, and customers pay after ${span(d, MONTHS_12)}.`, 'On a cash cost basis, both leave out depreciation and profit. There is no work in progress, and nothing else changes.', MONTHS_12.note],
      hints: ['Which two items hold depreciation, and which one holds profit?'],
      working: [
        { title: 'Finished goods', text: `Depreciation comes out: ${rupees(dep)} × ${s} ÷ 12 = ${rupees((dep * s) / 12)}` },
        { title: 'Debtors', text: `Depreciation and profit come out: ${rupees(dep + profit)} × ${d} ÷ 12 = ${rupees(((dep + profit) * d) / 12)}` },
        { title: 'Difference', text: `${rupees((dep * s) / 12)} + ${rupees(((dep + profit) * d) / 12)} = ${rupees(answer)}` },
      ],
      explanation: 'Cash cost asks how much money must really be found. Neither depreciation nor profit is paid out, so both leave the estimate.',
      answer,
      errors: [
        err((profit * d) / 12, 'Took out the profit only.', 'Depreciation comes out of finished goods and debtors as well.', true),
        err((dep * (s + d)) / 12, 'Took out the depreciation only.', 'Debtors at the selling price hold profit too.'),
        err(((dep + profit) * d) / 12, 'Corrected the debtors only.', 'Finished goods at total cost hold depreciation.'),
        err(((dep + profit) * (s + d)) / 12, 'Took profit out of finished goods.', 'They were at total cost, with no profit in them.'),
        err((dep * s + profit * d) / 12, 'Left depreciation in the debtors.', 'The selling price covers depreciation, so debtors hold it too.'),
      ],
    };
  },
  check: (q) => {
    const s = noted(q, /held for ([\d.]+) month/);
    const d = noted(q, /pay after ([\d.]+) month/);
    const [sales, cash, dep] = [val(q, 'Sales, all on credit'), val(q, 'Cash cost of goods made and sold'), val(q, 'Depreciation')];
    return ((cash + dep) * s + sales * d - cash * (s + d)) / 12;
  },
});

// ---------------------------------------------------------------- c7: a second shift

const shiftUnit = figureTemplate({
  id: 'F23.finished-goods-on-two-shifts',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickCompany(rng), pickGoods(rng)];
    const each = rng.step(500, 2500, 100);
    const [material, wages, variable] = [rng.step(60, 160, 10), rng.step(30, 80, 10), rng.step(10, 40, 5)];
    const fixed = rng.step(20, 80, 10);
    const n = rng.int(1, 2);
    const answer = 2 * each * n * (material + wages + variable + fixed / 2);
    return {
      text: `${f} makes ${count(each)} ${g.many} a month in one shift. It will add a second shift and double its output. Finished goods will still be kept for ${span(n, MONTHS_12)}. What will the stock of finished goods be on two shifts, at total cost?`,
      tables: [costTable([['Raw material', material], ['Wages', wages], ['Variable overheads', variable], ['Fixed overheads', fixed]], `Cost per ${g.one}, one shift`)],
      conventions: ['The total of fixed overheads does not change. Other costs per unit stay as they are.'],
      hints: ['What happens to fixed overheads per unit when output doubles?'],
      working: [
        { title: 'Cost of a unit on two shifts', text: `${rupees(material)} + ${rupees(wages)} + ${rupees(variable)} + ${rupees(fixed)} ÷ 2 = ${rupees(material + wages + variable + fixed / 2)}` },
        { title: 'Units held', text: `${count(each)} × 2 × ${n} = ${count(2 * each * n)}` },
        { title: 'Stock', text: `${count(2 * each * n)} × ${rupees(material + wages + variable + fixed / 2)} = ${rupees(answer)}` },
      ],
      explanation: 'Twice as many units share the same fixed overheads. So the stock doubles in units but less than doubles in money.',
      answer,
      errors: [
        err(2 * each * n * (material + wages + variable + fixed), 'Kept the fixed overheads per unit unchanged.', 'The same total is spread over twice the units.', true),
        err(each * n * (material + wages + variable + fixed / 2), 'Kept the number of units unchanged.', 'Output doubles, so a month of stock is twice as many units.'),
        err(2 * each * n * (material + wages + variable), 'Left out the fixed overheads.', 'The stock is at total cost, so they are shared out as well.'),
        err(2 * each * n * (material + wages + variable + 2 * fixed), 'Doubled the fixed overheads per unit along with the output.', 'It is the output that doubles. The share of each unit is halved.'),
        err(each * n * (material + wages + variable + fixed), 'Took the stock as it is on one shift.', 'Twice the output means twice the units in store.'),
        err(2 * each * n * (material + wages + (variable + fixed) / 2), 'Halved the variable overheads too.', 'They are spent on every unit, however many are made.'),
      ],
    };
  },
  check: (q) => {
    const m = grab(q, /makes ([\d,]+) /);
    const n = grab(q, /kept for (\d+)/);
    return n * (2 * m * (val(q, 'Raw material') + val(q, 'Wages') + val(q, 'Variable overheads')) + m * val(q, 'Fixed overheads'));
  },
});

const shiftExtra = figureTemplate({
  id: 'F23.extra-capital-for-a-second-shift',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickCompany(rng), pickGoods(rng)];
    const each = rng.step(600, 2400, 120);
    const [material, conv] = [rng.step(60, 150, 10), rng.step(40, 110, 10)];
    const [r, d, c] = [rng.int(1, 3), rng.int(1, 3), rng.int(1, 2)];
    const more = rng.pick([25, 50, 60, 75]);
    const cost = material + conv;
    const parts = [(each * r * material * more) / 100, each * d * cost, each * c * material] as const;
    const answer = parts[0] + parts[1] - parts[2];
    if (!whole(parts[0]) || answer < 0.25 * (parts[0] + parts[1])) return null;
    return {
      text: `${f} makes and sells ${count(each)} ${g.many} a month and will double this with a second shift. Its average stock of raw material needs to rise by only ${more}%. How much extra working capital will the second shift need?`,
      tables: [table(['One shift', 'Figure'], [['Raw material per unit', rupees(material)], ['Wages and overheads per unit', rupees(conv)], ['Material in store', span(r, MONTHS_12)], ['Credit to customers', span(d, MONTHS_12)], ['Credit from suppliers', span(c, MONTHS_12)]])],
      conventions: ['Cost per unit and both credit periods stay the same. Debtors are taken at cost.', 'The first shift hands its work in progress to the second, so that does not rise. No finished goods are kept, and wages and overheads are paid at once.'],
      hints: ['Take the balances one at a time: which of them double?'],
      working: [
        { title: 'Extra raw material', text: `${more}% of ${count(each)} × ${r} × ${rupees(material)} = ${rupees(parts[0])}` },
        { title: 'Extra debtors', text: `${count(each)} × ${d} × ${rupees(cost)} = ${rupees(parts[1])}` },
        { title: 'Extra creditors', text: `${count(each)} × ${c} × ${rupees(material)} = ${rupees(parts[2])}` },
        { title: 'Extra working capital', text: `${rupees(parts[0])} + ${rupees(parts[1])} − ${rupees(parts[2])} = ${rupees(answer)}` },
      ],
      explanation: 'Debtors and creditors follow sales and purchases, so they double. Stock and work in progress rise by less, and that is the saving of a second shift.',
      answer,
      errors: [
        err(each * r * material + parts[1] - parts[2], 'Doubled the stock of raw material.', `It rises by only ${more}%.`, true),
        err(parts[0] + parts[1], 'Left out the extra credit from suppliers.', 'Twice the purchases bring twice the credit.'),
        err(answer + each * (material + conv / 2) * 0.5, 'Added more work in progress.', 'One shift hands its unfinished work to the next, so there is no more of it.'),
        err(parts[1] - parts[2], 'Left out the extra raw material.', `The store has to hold ${more}% more.`),
        err(parts[0] + each * d * material - parts[2], 'Took the debtors at material cost only.', 'Goods sold have wages and overheads in them too.'),
      ],
    };
  },
  check: (q) => {
    const m = grab(q, /sells ([\d,]+) /);
    const [a, b] = [val(q, 'Raw material per unit'), val(q, 'Wages and overheads per unit')];
    return m * (a * ((val(q, 'Material in store') * (percents(q)[0] as number)) / 100 + val(q, 'Credit to customers') - val(q, 'Credit from suppliers')) + b * val(q, 'Credit to customers'));
  },
});

export const figureTemplates: Template[] = [
  materialStock, twoMaterials, wip, wipStaged, finished, debtorsCost, homeAndExport, profitInDebtors, lag, creditors, net, shareOfTotal,
  wholeStatement, cashCostUnit, twoBases, shiftUnit, shiftExtra,
].map((t) => twoMarks(t));
