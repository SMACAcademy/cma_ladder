/**
 * C05 figure templates: work in progress and finished goods in the cost sheet, valuing closing
 * stock, cost and profit per unit, profit on cost and on sales, and prices to quote. The answers
 * come from the cost sheet engine; `verify` works from the printed page.
 */
import {
  closingStockValue,
  closingUnits,
  costSheet,
  estimate,
  priceFromProfitOnCost,
  priceFromProfitOnSales,
  profitOnCostFromSales,
  profitOnSalesFromCost,
} from '@/engine/costing/costSheet';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, money, percents, pickFirm, pickMonth, pickProduct, rupees, val } from './costing.shared';
import { ADMIN, ADMIN_NOTE } from './sheet.shared';

const OW = 'Opening work in progress';
const CW = 'Closing work in progress';
const OF = 'Opening stock of finished goods';
const CF = 'Closing stock of finished goods';
const SD = 'Selling and distribution overheads';
const WIP_NOTE = 'Work in progress is valued at works cost.';
const FG_NOTE = 'Finished goods are valued at cost of production.';
const NO_WIP = 'There was no work in progress.';

// ---------------------------------------------------------------- c1: work in progress

export const worksWithWipTemplate = figureTemplate({
  id: 'C05.works-cost-with-wip',
  conceptId: 'c1',
  difficulty: 'easy',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const [prime, fo, o, c] = [rng.step(150000, 320000, 5000), rng.step(40000, 90000, 1000), rng.step(12000, 45000, 1000), rng.step(12000, 45000, 1000)];
    if (Math.abs(o - c) < 4000) return null;
    const s = costSheet({ material: 0, directWages: prime, factoryOverheads: fo, workInProgress: { opening: o, closing: c } });
    return {
      text: `From these figures of ${f} for ${m}, what is the works cost?`,
      tables: [money([['Prime cost', prime], ['Factory overheads', fo], [OW, o], [CW, c]])],
      conventions: [WIP_NOTE],
      hints: ['Work already begun at the start is added. Work still unfinished at the end is deducted.'],
      working: [
        { title: 'Before adjustment', text: `${rupees(prime)} + ${rupees(fo)} = ${rupees(s.grossWorksCost)}` },
        { title: 'Works cost', text: `${rupees(s.grossWorksCost)} + ${rupees(o)} - ${rupees(c)} = ${rupees(s.worksCost)}` },
      ],
      explanation: `The works cost of the goods completed in the month is ${rupees(s.worksCost)}.`,
      answer: s.worksCost,
      errors: [
        err(prime + fo + c - o, 'Exchanged the opening and closing work in progress.', 'Opening work in progress is added and closing work in progress is deducted.', true),
        err(prime + fo, 'Ignored the work in progress.', 'Some work was carried in from last month and some is carried to the next.'),
        err(prime + fo + o, 'Did not deduct the closing work in progress.', 'It is not yet complete.'),
        err(prime + o - c, 'Left out the factory overheads.', 'They are part of works cost.'),
      ],
    };
  },
  check: (q) => val(q, 'Prime cost') + val(q, 'Factory overheads') + val(q, OW) - val(q, CW),
});

export const worksFromElementsTemplate = figureTemplate({
  id: 'C05.works-cost-from-the-elements',
  conceptId: 'c1',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [mat, wages, pct] = [rng.step(80000, 200000, 1000), rng.step(40000, 110000, 1000), rng.pick([40, 50, 60, 75, 80])];
    const [o, c] = [rng.step(12000, 45000, 1000), rng.step(12000, 45000, 1000)];
    if (Math.abs(o - c) < 4000) return null;
    const fo = (wages * pct) / 100;
    const s = costSheet({ material: mat, directWages: wages, factoryOverheads: fo, workInProgress: { opening: o, closing: c } });
    return {
      text: `Factory overheads are ${pct}% of direct wages. From the figures below, what is the works cost of the month?`,
      tables: [money([['Direct material used', mat], ['Direct wages', wages], [OW, o], [CW, c]])],
      conventions: [WIP_NOTE],
      hints: ['Find the overheads from the wages, then adjust for work in progress.'],
      working: [
        { title: 'Factory overheads', text: `${pct}% of ${rupees(wages)} = ${rupees(fo)}` },
        { title: 'Before adjustment', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(fo)} = ${rupees(s.grossWorksCost)}` },
        { title: 'Works cost', text: `${rupees(s.grossWorksCost)} + ${rupees(o)} - ${rupees(c)} = ${rupees(s.worksCost)}` },
      ],
      explanation: `After factory overheads and the change in work in progress, the works cost is ${rupees(s.worksCost)}.`,
      answer: s.worksCost,
      errors: [
        err(s.grossWorksCost + c - o, 'Exchanged the opening and closing work in progress.', 'Opening work in progress is added and closing work in progress is deducted.', true),
        err(s.grossWorksCost, 'Ignored the work in progress.', 'Works cost is adjusted for the work begun earlier and the work left unfinished.'),
        err(mat + wages + o - c, 'Left out the factory overheads.', 'They are part of works cost.'),
        err(s.worksCost + ((mat - wages) * pct) / 100, 'Took the percentage on material.', 'The base given is direct wages.'),
      ],
    };
  },
  check: (q) => val(q, 'Direct material used') + val(q, 'Direct wages') * (1 + (percents(q)[0] ?? NaN) / 100) + val(q, OW) - val(q, CW),
});

export const missingWipTemplate = figureTemplate({
  id: 'C05.find-closing-wip',
  conceptId: 'c1',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [prime, fo, o, c] = [rng.step(150000, 320000, 5000), rng.step(40000, 90000, 1000), rng.step(20000, 60000, 1000), rng.step(20000, 60000, 1000)];
    if (Math.abs(o - c) < 6000 || 2 * o - c < 5000) return null;
    const works = costSheet({ material: 0, directWages: prime, factoryOverheads: fo, workInProgress: { opening: o, closing: c } }).worksCost;
    const change = Math.abs(c - o);
    return {
      text: 'The value of the work in progress at the end of the month is missing. What is it?',
      tables: [money([['Prime cost', prime], ['Factory overheads', fo], [OW, o], ['Works cost', works]])],
      conventions: [WIP_NOTE],
      hints: ['Works cost = prime cost + factory overheads + opening - closing work in progress.', 'Find what the works cost would be if nothing were left unfinished.'],
      working: [
        { title: 'If all the work were complete', text: `${rupees(prime)} + ${rupees(fo)} + ${rupees(o)} = ${rupees(prime + fo + o)}` },
        { title: 'Closing work in progress', text: `${rupees(prime + fo + o)} - ${rupees(works)} = ${rupees(c)}` },
      ],
      explanation: `Costs of ${rupees(prime + fo + o)} were in the factory, and ${rupees(works)} of them went into finished work. The rest, ${rupees(c)}, is still in progress.`,
      answer: c,
      errors: [
        err(2 * o - c, 'Moved the work in progress in the wrong direction.', c > o ? 'Works cost is less than the costs of the month, so work in progress has risen.' : 'Works cost is more than the costs of the month, so work in progress has fallen.', true),
        err(change, 'Gave the change in work in progress.', 'The change must be combined with the opening figure.'),
        err(o, 'Took the closing figure as equal to the opening one.', 'They would be equal only if works cost were prime cost plus factory overheads.'),
        err(o + c, 'Counted the opening work in progress twice.', 'It is added once to the costs of the month.'),
      ],
    };
  },
  check: (q) => val(q, 'Prime cost') + val(q, 'Factory overheads') + val(q, OW) - val(q, 'Works cost'),
});

// ---------------------------------------------------------------- c2: finished goods

export const goodsSoldTemplate = figureTemplate({
  id: 'C05.cost-of-goods-sold',
  conceptId: 'c2',
  difficulty: 'easy',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const [p, o, c] = [rng.step(180000, 420000, 5000), rng.step(15000, 60000, 1000), rng.step(15000, 60000, 1000)];
    if (Math.abs(o - c) < 4000) return null;
    const answer = p + o - c;
    return {
      text: `From these figures of ${f} for ${m}, what is the cost of goods sold?`,
      tables: [money([['Cost of production', p], [OF, o], [CF, c]])],
      conventions: [FG_NOTE],
      hints: ['Goods ready for sale, less those not sold.'],
      working: [
        { title: 'Ready for sale', text: `${rupees(p)} + ${rupees(o)} = ${rupees(p + o)}` },
        { title: 'Cost of goods sold', text: `${rupees(p + o)} - ${rupees(c)} = ${rupees(answer)}` },
      ],
      explanation: `Goods costing ${rupees(p + o)} were ready for sale and ${rupees(c)} are left, so the goods sold cost ${rupees(answer)}.`,
      answer,
      errors: [
        err(p + c - o, 'Exchanged the opening and closing stocks.', 'Opening stock is added and closing stock is deducted.', true),
        err(p, 'Ignored the stocks of finished goods.', 'The goods sold are not the same as the goods made.'),
        err(p + o, 'Did not deduct the closing stock.', 'Those goods have not been sold.'),
        err(p + o + c, 'Added both stocks.', 'The closing stock has not been sold.'),
      ],
    };
  },
  check: (q) => val(q, 'Cost of production') + val(q, OF) - val(q, CF),
});

export const productionFromSoldTemplate = figureTemplate({
  id: 'C05.cost-of-production-worked-back',
  conceptId: 'c2',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [p, o, c, sd] = [rng.step(180000, 420000, 5000), rng.step(15000, 60000, 1000), rng.step(15000, 60000, 1000), rng.step(12000, 40000, 1000)];
    if (Math.abs(o - c) < 4000) return null;
    const sold = p + o - c;
    return {
      text: 'From the figures below, what was the cost of production of the year?',
      tables: [money([['Cost of sales', sold + sd], [SD, sd], [OF, o], [CF, c]])],
      conventions: [FG_NOTE],
      hints: ['Find the cost of goods sold first.', 'Working backwards, what was added is deducted, and what was deducted is added.'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(sold + sd)} - ${rupees(sd)} = ${rupees(sold)}` },
        { title: 'Cost of production', text: `${rupees(sold)} + ${rupees(c)} - ${rupees(o)} = ${rupees(p)}` },
      ],
      explanation: `The goods sold cost ${rupees(sold)}. With the closing stock added and the opening stock taken away, the goods made cost ${rupees(p)}.`,
      answer: p,
      errors: [
        err(sold + o - c, 'Added the opening stock and deducted the closing stock.', 'Going back to the cost of production, the signs are reversed.', true),
        err(sold, 'Took the cost of goods sold as the cost of production.', 'The two differ when the stock changes.'),
        err(p + sd, 'Did not take out the selling and distribution overheads.', 'They are added after the cost of goods sold.'),
        err(sold + c, 'Left out the opening stock.', 'Those goods were made in an earlier year.'),
      ],
    };
  },
  check: (q) => val(q, 'Cost of sales') - val(q, SD) + val(q, CF) - val(q, OF),
});

// ---------------------------------------------------------------- c3: valuing closing stock

export const closingUnitsTemplate = figureTemplate({
  id: 'C05.units-in-closing-stock',
  conceptId: 'c3',
  difficulty: 'easy',
  version: 2,
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [o, made] = [rng.step(200, 900, 50), rng.step(3000, 8000, 100)];
    const sold = made - rng.step(150, 1200, 50) + rng.pick([0, o]);
    const answer = closingUnits({ opening: o, produced: made, sold });
    if (sold === made || answer <= 0) return null;
    return {
      text: `${f} had ${count(o)} ${p.many} in stock at the start of the year. It made ${count(made)} during the year and sold ${count(sold)}. How many were in stock at the end?`,
      hints: ['What was there, plus what was made, less what was sold.'],
      working: [{ title: 'Closing stock', text: `${count(o)} + ${count(made)} - ${count(sold)} = ${count(answer)}` }],
      explanation: `${count(o + made)} were ready for sale and ${count(sold)} were sold, so ${count(answer)} are left.`,
      answer,
      errors: [
        err(Math.abs(made - sold), 'Left out the opening stock.', 'The units held at the start could also be sold.', true),
        err(Math.abs(made - sold - o), 'Deducted the opening stock.', 'It adds to the units ready for sale.'),
        err(o, 'Took the closing stock as equal to the opening stock.', 'The stock changes when units made and units sold differ.'),
        err(answer + o, 'Counted the opening stock twice.', 'It is added once.'),
      ],
    };
  },
  check: (q) => grab(q, /had ([\d,]+)/) + grab(q, /made ([\d,]+)/) - grab(q, /sold ([\d,]+)/),
});

export const closingValueTemplate = figureTemplate({
  id: 'C05.value-of-closing-stock',
  conceptId: 'c3',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const made = rng.step(1000, 4000, 200);
    const left = rng.step(100, Math.floor(made / 400) * 100, 50);
    const [uw, ua, us] = [rng.int(60, 160), rng.int(8, 25), rng.int(6, 20)];
    const sold = made - left;
    const [works, adm, sd] = [uw * made, ua * made, us * sold];
    const answer = closingStockValue(works + adm, made, left);
    return {
      text: `In its first year a factory made ${count(made)} ${p.many} and sold ${count(sold)}. At what value is the closing stock shown in the cost sheet?`,
      tables: [money([['Works cost', works], [ADMIN, adm], [SD, sd]])],
      conventions: [`${FG_NOTE} ${ADMIN_NOTE}`, NO_WIP],
      hints: ['Find the cost of production of one unit.', 'Have the unsold units caused any selling cost?'],
      working: [
        { title: 'Cost of production', text: `${rupees(works)} + ${rupees(adm)} = ${rupees(works + adm)}, or ${rupees(uw + ua)} a unit` },
        { title: 'Units left', text: `${count(made)} - ${count(sold)} = ${count(left)}` },
        { title: 'Value', text: `${count(left)} × ${rupees(uw + ua)} = ${rupees(answer)}` },
      ],
      explanation: `The ${count(left)} unsold units are valued at the cost of production of ${rupees(uw + ua)} each: ${rupees(answer)}.`,
      answer,
      errors: [
        err(((works + adm + sd) * left) / made, 'Included the selling and distribution overheads.', 'The unsold units have not been sold or delivered.', true),
        err(uw * left, 'Left out the administration overheads.', 'Those related to production are part of the cost of production.'),
        err(((works + adm) * left) / sold, 'Divided the cost of production by the units sold.', 'The cost was incurred on every unit made.'),
        err((uw + ua) * sold, 'Gave the cost of the units sold.', 'The question asks for the units left in stock.'),
      ],
    };
  },
  check: (q) => ((val(q, 'Works cost') + val(q, ADMIN)) / grab(q, /made ([\d,]+)/)) * (grab(q, /made ([\d,]+)/) - grab(q, /sold ([\d,]+)/)),
});

export const soldWithOpeningUnitsTemplate = figureTemplate({
  id: 'C05.goods-sold-with-opening-units',
  conceptId: 'c3',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const [o, made, left] = [rng.step(200, 600, 50), rng.step(2000, 5000, 100), rng.step(200, 900, 50)];
    const [u0, u1] = [rng.int(60, 120), rng.int(70, 150)];
    if (o === left || Math.abs(u0 - u1) < 5) return null;
    const sold = o + made - left;
    const answer = o * u0 + made * u1 - closingStockValue(made * u1, made, left);
    return {
      text: `A factory began the year with ${count(o)} ${p.many} valued at ${rupees(o * u0)}. It made ${count(made)} at a cost of production of ${rupees(made * u1)}, and sold ${count(sold)}. What is the cost of goods sold?`,
      conventions: ['The opening stock is sold first, so the closing stock is valued at this year’s cost of production per unit.'],
      hints: ['How many are left, and what did each cost to make this year?', 'Cost of goods sold = opening stock + cost of production - closing stock.'],
      working: [
        { title: 'Units left', text: `${count(o)} + ${count(made)} - ${count(sold)} = ${count(left)}` },
        { title: 'Closing stock', text: `${rupees(made * u1)} ÷ ${count(made)} = ${rupees(u1)}; ${count(left)} × ${rupees(u1)} = ${rupees(left * u1)}` },
        { title: 'Cost of goods sold', text: `${rupees(o * u0)} + ${rupees(made * u1)} - ${rupees(left * u1)} = ${rupees(answer)}` },
      ],
      explanation: `The closing stock of ${count(left)} units is worth ${rupees(left * u1)}, so the goods sold cost ${rupees(answer)}.`,
      answer,
      errors: [
        err(sold * u1, 'Valued all the units sold at this year’s cost.', 'The opening units were made at last year’s cost.', true),
        err(o * u0 + made * u1 - left * u0, 'Valued the closing stock at last year’s cost.', 'The opening units are sold first, so what is left was made this year.'),
        err(o * u0 + made * u1, 'Did not deduct the closing stock.', 'Those units have not been sold.'),
        err(made * u1 - left * u1, 'Left out the opening stock.', 'It was sold this year too.'),
      ],
    };
  },
  check(q) {
    const [open = NaN, prod = NaN] = amounts(q);
    const [o, made, sold] = [grab(q, /with ([\d,]+)/), grab(q, /made ([\d,]+)/), grab(q, /sold ([\d,]+)/)];
    return open + prod - (prod / made) * (o + made - sold);
  },
});

// ---------------------------------------------------------------- c4: cost and profit per unit

export const unitCostTemplate = figureTemplate({
  id: 'C05.cost-of-production-per-unit',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const made = rng.step(1000, 4000, 100);
    const sold = Math.round((made * rng.pick([60, 65, 70, 75, 80])) / 1000) * 10;
    const [uw, ua] = [rng.int(60, 180), rng.int(10, 40)];
    return {
      text: `${f} made ${count(made)} ${p.many} in the month and sold ${count(sold)} of them. What is the cost of production of one ${p.one}?`,
      tables: [money([['Works cost', uw * made], [ADMIN, ua * made]])],
      conventions: [ADMIN_NOTE],
      hints: ['On how many units was the cost of production incurred?'],
      working: [
        { title: 'Cost of production', text: `${rupees(uw * made)} + ${rupees(ua * made)} = ${rupees((uw + ua) * made)}` },
        { title: 'Per unit', text: `${rupees((uw + ua) * made)} ÷ ${count(made)} = ${rupees(uw + ua)}` },
      ],
      explanation: `The cost of production belongs to all ${count(made)} units made, sold or not: ${rupees(uw + ua)} each.`,
      answer: uw + ua,
      errors: [
        err(((uw + ua) * made) / sold, 'Divided by the units sold.', 'The cost was incurred on every unit made.', true),
        err(uw, 'Left out the administration overheads.', 'Those related to production are part of the cost of production.'),
        err((uw * made) / sold, 'Left out administration overheads and divided by the units sold.', 'Both the total and the units are wrong.'),
        err(((uw + ua) * made) / (made + sold), 'Divided by the units made and sold added together.', 'The units sold are already among the units made.'),
      ],
    };
  },
  check: (q) => (val(q, 'Works cost') + val(q, ADMIN)) / grab(q, /made ([\d,]+)/),
});

export const profitPerUnitTemplate = figureTemplate({
  id: 'C05.profit-per-unit',
  conceptId: 'c4',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const units = rng.step(800, 4000, 100);
    const [uc, us, up] = [rng.int(80, 220), rng.int(8, 30), rng.int(15, 60)];
    const price = uc + us + up;
    return {
      text: `${f} made and sold ${count(units)} ${p.many} in the year at ${rupees(price)} each. What is the profit on each ${p.one}?`,
      tables: [money([['Cost of production', uc * units], [SD, us * units]])],
      hints: ['Bring each total down to one unit.'],
      working: [
        { title: 'Cost of sales', text: `${rupees(uc * units)} + ${rupees(us * units)} = ${rupees((uc + us) * units)}` },
        { title: 'Per unit', text: `${rupees((uc + us) * units)} ÷ ${count(units)} = ${rupees(uc + us)}` },
        { title: 'Profit', text: `${rupees(price)} - ${rupees(uc + us)} = ${rupees(up)}` },
      ],
      explanation: `Each ${p.one} costs ${rupees(uc + us)} to make and sell and brings in ${rupees(price)}: a profit of ${rupees(up)}.`,
      answer: up,
      errors: [
        err(up + us, 'Left out the selling and distribution overheads.', 'They are part of the cost of sales.', true),
        err(up + 2 * us, 'Added the selling and distribution overheads to the profit.', 'They are a cost, so they lower the profit.'),
        err(uc + us, 'Gave the cost of each unit.', 'Profit is the price less this cost.'),
        err(uc, 'Gave the cost of production of each unit.', 'Profit is the price less the full cost.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) - (val(q, 'Cost of production') + val(q, SD)) / grab(q, /sold ([\d,]+)/),
});

// ---------------------------------------------------------------- c5: profit on cost and on sales

export const priceOnCostTemplate = figureTemplate({
  id: 'C05.price-with-profit-on-cost',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [cost, pct, p] = [rng.step(20000, 240000, 2000), rng.pick([15, 20, 25, 30, 40]), pickProduct(rng)];
    const answer = priceFromProfitOnCost(cost, pct);
    const profit = answer - cost;
    return {
      text: `The cost of sales of a lot of ${p.many} is ${rupees(cost)}. The maker wants a profit of ${pct}% on cost. At what price should the lot be sold?`,
      hints: ['Take the cost as 100.'],
      working: [
        { title: 'Profit', text: `${pct}% of ${rupees(cost)} = ${rupees(profit)}` },
        { title: 'Price', text: `${rupees(cost)} + ${rupees(profit)} = ${rupees(answer)}` },
      ],
      explanation: `With profit on cost, the price is ${100 + pct}% of the cost: ${rupees(answer)}.`,
      answer,
      errors: [
        err(priceFromProfitOnSales(cost, pct), 'Took the profit as a percentage of the price.', 'The profit wanted is on cost, so it is simply added to the cost.', true),
        err(profit, 'Gave the profit alone.', 'The price must cover the cost as well.'),
        err(cost - profit, 'Deducted the profit from the cost.', 'Profit is added to the cost.'),
        err(cost, 'Gave the cost without any profit.', 'The profit must be added.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * (100 + (percents(q)[0] ?? NaN))) / 100,
});

export const priceOnSalesTemplate = figureTemplate({
  id: 'C05.price-with-profit-on-sales',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 20, 25, 30, 40]);
    const answer = rng.step(30000, 300000, 2000);
    const cost = (answer * (100 - pct)) / 100;
    const p = pickProduct(rng);
    if (!Number.isInteger(cost)) return null;
    return {
      text: `The cost of sales of a lot of ${p.many} is ${rupees(cost)}. The maker wants a profit of ${pct}% on the selling price. What should the selling price be?`,
      hints: [`Take the price as 100. The cost is then ${100 - pct}.`],
      working: [{ title: 'Price', text: `${rupees(cost)} × 100 ÷ ${100 - pct} = ${rupees(answer)}` }],
      explanation: `The cost is ${100 - pct}% of the price, so the price is ${rupees(answer)}. The profit is ${rupees(answer - cost)}, which is ${pct}% of the price.`,
      answer: priceFromProfitOnSales(cost, pct),
      errors: [
        err(priceFromProfitOnCost(cost, pct), `Added ${pct}% of the cost.`, 'The profit wanted is a percentage of the price, which is higher than the cost.', true),
        err(answer - cost, 'Gave the profit alone.', 'The price must cover the cost as well.'),
        err((cost * (100 - pct)) / 100, `Took ${pct}% off the cost.`, 'The price must be above the cost to leave a profit.'),
        err((cost * 100) / pct, `Divided the cost by ${pct}%.`, `The cost is ${100 - pct}% of the price, not ${pct}%.`),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * 100) / (100 - (percents(q)[0] ?? NaN)),
});

export const convertProfitTemplate = figureTemplate({
  id: 'C05.profit-on-cost-to-sales',
  conceptId: 'c5',
  difficulty: 'medium',
  version: 2,
  format: PERCENT,
  build(rng) {
    const p = pickProduct(rng);
    const onCost = rng.bool();
    const x = onCost ? rng.pick([20, 25, 30, 40, 50, 60]) : rng.pick([15, 20, 25, 30, 40]);
    const answer = onCost ? profitOnSalesFromCost(x) : profitOnCostFromSales(x);
    const other = onCost ? profitOnCostFromSales(x) : profitOnSalesFromCost(x);
    const [cost, price] = onCost ? [100, 100 + x] : [100 - x, 100];
    const [from, to] = onCost ? ['cost', 'sales'] : ['sales', 'cost'];
    return {
      text: `A maker of ${p.many} earns a profit of ${x}% on ${from}. What percentage is this on ${to}?`,
      hints: [`Take the ${from} as ₹ 100 and find the ${to}.`],
      working: [
        { title: `If ${from} ${onCost ? 'is' : 'are'} ₹ 100`, text: `Profit is ₹ ${x} and ${to} ${onCost ? 'are' : 'is'} ₹ ${onCost ? price : cost}` },
        { title: `On ${to}`, text: `${x} ÷ ${onCost ? price : cost} × 100 = ${PERCENT.text(answer)}` },
      ],
      explanation: `The profit is the same ₹ ${x}, but it is now compared with ₹ ${onCost ? price : cost}: ${PERCENT.text(answer)} on ${to}.`,
      answer,
      errors: [
        err(x, 'Took the two percentages as equal.', 'Cost and sales differ by the profit, so the same profit is a different percentage of each.', true),
        err(other, onCost ? 'Deducted the profit from 100 instead of adding it.' : 'Added the profit to 100 instead of deducting it.', onCost ? 'Sales are cost plus profit.' : 'Cost is sales less profit.'),
        err((cost * 100) / price, 'Gave the cost as a percentage of sales.', 'The question asks for the profit.'),
      ],
    };
  },
  check(q) {
    const x = percents(q)[0] ?? NaN;
    return /% on cost\./.test(q.prompt.text) ? (x * 100) / (100 + x) : (x * 100) / (100 - x);
  },
});

export const salesFromStocksTemplate = figureTemplate({
  id: 'C05.sales-for-a-wanted-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 20, 25]);
    const sales = rng.step(300000, 700000, 20000);
    const cos = (sales * (100 - pct)) / 100;
    const [o, c, sd] = [rng.step(15000, 60000, 1000), rng.step(15000, 60000, 1000), rng.step(12000, 45000, 1000)];
    const prod = cos - sd - o + c;
    if (Math.abs(o - c) < 5000) return null;
    return {
      text: `A factory earned a profit of ${pct}% on sales. From the figures below, how much were the sales?`,
      tables: [money([['Cost of production', prod], [OF, o], [CF, c], [SD, sd]])],
      conventions: [FG_NOTE],
      hints: ['Find the cost of sales first.', `The cost of sales is ${100 - pct}% of the sales.`],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(prod)} + ${rupees(o)} - ${rupees(c)} = ${rupees(cos - sd)}` },
        { title: 'Cost of sales', text: `${rupees(cos - sd)} + ${rupees(sd)} = ${rupees(cos)}` },
        { title: 'Sales', text: `${rupees(cos)} × 100 ÷ ${100 - pct} = ${rupees(sales)}` },
      ],
      explanation: `The cost of sales is ${rupees(cos)}, which is ${100 - pct}% of the sales. The sales were ${rupees(sales)}.`,
      answer: priceFromProfitOnSales(cos, pct),
      errors: [
        err(priceFromProfitOnCost(cos, pct), `Added ${pct}% of the cost of sales.`, 'The profit is a percentage of sales, not of cost.', true),
        err(priceFromProfitOnSales(prod + c - o + sd, pct), 'Exchanged the opening and closing stocks.', 'Opening stock is added and closing stock is deducted.'),
        err(priceFromProfitOnSales(cos - sd, pct), 'Left out the selling and distribution overheads.', 'They are part of the cost of sales.'),
        err(cos, 'Gave the cost of sales.', 'The profit must be added to reach the sales.'),
      ],
    };
  },
  check: (q) => ((val(q, 'Cost of production') + val(q, OF) - val(q, CF) + val(q, SD)) * 100) / (100 - (percents(q)[0] ?? NaN)),
});

// ---------------------------------------------------------------- c6: down to profit

export const profitTemplate = figureTemplate({
  id: 'C05.profit-of-the-year',
  conceptId: 'c6',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [p, o, c, sd, profit] = [rng.step(250000, 500000, 5000), rng.step(15000, 60000, 1000), rng.step(15000, 60000, 1000), rng.step(20000, 50000, 1000), rng.step(40000, 110000, 1000)];
    if (Math.abs(o - c) < 5000) return null;
    const sales = p + o - c + sd + profit;
    return {
      text: `From these figures of ${f} for the year ended 31 March 2027, what is the profit?`,
      tables: [money([['Sales', sales], ['Cost of production', p], [OF, o], [CF, c], [SD, sd]])],
      conventions: [FG_NOTE],
      hints: ['Find the cost of goods sold, then the cost of sales.'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(p)} + ${rupees(o)} - ${rupees(c)} = ${rupees(p + o - c)}` },
        { title: 'Cost of sales', text: `${rupees(p + o - c)} + ${rupees(sd)} = ${rupees(p + o - c + sd)}` },
        { title: 'Profit', text: `${rupees(sales)} - ${rupees(p + o - c + sd)} = ${rupees(profit)}` },
      ],
      explanation: `Sales of ${rupees(sales)} less the cost of sales of ${rupees(p + o - c + sd)} leave a profit of ${rupees(profit)}.`,
      answer: profit,
      errors: [
        err(profit + 2 * (o - c), 'Exchanged the opening and closing stocks.', 'Opening stock is added to the cost and closing stock is deducted.', true),
        err(profit + sd, 'Left out the selling and distribution overheads.', 'They are part of the cost of sales.'),
        err(profit + o - c, 'Ignored the stocks of finished goods.', 'The goods sold are not the same as the goods made.'),
        err(profit - c, 'Did not deduct the closing stock from the cost.', 'Those goods have not been sold.'),
        err(profit + o, 'Left out the opening stock.', 'Those goods were sold this year.'),
      ],
    };
  },
  check: (q) => val(q, 'Sales') - (val(q, 'Cost of production') + val(q, OF) - val(q, CF) + val(q, SD)),
});

export const profitFromUnitsTemplate = figureTemplate({
  id: 'C05.profit-with-unsold-units',
  conceptId: 'c6',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const made = rng.step(1000, 4000, 100);
    const left = rng.step(100, Math.floor(made / 500) * 100, 50);
    const sold = made - left;
    const [uc, us, up] = [rng.int(70, 180), rng.int(5, 20), rng.int(20, 60)];
    const price = uc + us + up;
    const answer = sold * up;
    return {
      text: `In its first year a factory made ${count(made)} ${p.many} at a cost of production of ${rupees(uc * made)}. It sold ${count(sold)} at ${rupees(price)} each. Selling overheads are ${rupees(us)} for each unit sold. What is the profit?`,
      conventions: [FG_NOTE],
      hints: ['What did the units that were sold cost to make?', 'Selling overheads are for the units sold only.'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(uc * made)} ÷ ${count(made)} = ${rupees(uc)}; ${count(sold)} × ${rupees(uc)} = ${rupees(sold * uc)}` },
        { title: 'Cost of sales', text: `${rupees(sold * uc)} + ${count(sold)} × ${rupees(us)} = ${rupees(sold * (uc + us))}` },
        { title: 'Profit', text: `${rupees(sold * price)} - ${rupees(sold * (uc + us))} = ${rupees(answer)}` },
      ],
      explanation: `Each unit sold leaves ${rupees(price)} - ${rupees(uc)} - ${rupees(us)} = ${rupees(up)}, so the profit is ${rupees(answer)}. The unsold units wait in stock at cost.`,
      answer,
      errors: [
        err(sold * price - made * uc - sold * us, 'Charged the cost of all the units made against the sales.', `The ${count(left)} unsold units are carried forward in stock.`, true),
        err(sold * (up + us), 'Left out the selling overheads.', 'They are part of the cost of sales.'),
        err(made * up, 'Worked out the profit on all the units made.', 'Profit is earned only on units sold.'),
        err(answer - left * us, 'Charged selling overheads on all the units made.', 'They are incurred only for the units sold.'),
      ],
    };
  },
  check(q) {
    const [prod = NaN, price = NaN, us = NaN] = amounts(q);
    return grab(q, /sold ([\d,]+)/) * (price - us - prod / grab(q, /made ([\d,]+)/));
  },
});

// ---------------------------------------------------------------- c7: estimates and tenders

export const quoteTemplate = figureTemplate({
  id: 'C05.price-to-quote',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [mat, wages] = [rng.step(10000, 60000, 1000), rng.step(8000, 40000, 1000)];
    const [fp, pp] = [rng.pick([40, 50, 60, 75, 80]), rng.pick([10, 15, 20, 25])];
    if (mat === wages) return null;
    const e = estimate({ material: mat, directWages: wages, factoryPctOfWages: fp, profitPct: pp, profitOn: 'cost' });
    const works = e.worksCost;
    return {
      text: `A workshop is asked to quote for a job that needs direct material of ${rupees(mat)} and direct wages of ${rupees(wages)}. Factory overheads are ${fp}% of direct wages, and a profit of ${pp}% on cost is wanted. What price should it quote?`,
      conventions: ['There are no other overheads.'],
      hints: ['Build the cost first. The profit is on the full cost.'],
      working: [
        { title: 'Cost', text: `${rupees(mat)} + ${rupees(wages)} + ${fp}% of wages, ${rupees((wages * fp) / 100)} = ${rupees(works)}` },
        { title: 'Profit', text: `${pp}% of ${rupees(works)} = ${rupees(e.profit)}` },
        { title: 'Price', text: `${rupees(works)} + ${rupees(e.profit)} = ${rupees(e.price)}` },
      ],
      explanation: `The job costs ${rupees(works)}. With ${pp}% on cost the price to quote is ${rupees(e.price)}.`,
      answer: e.price,
      errors: [
        err(works + ((mat + wages) * pp) / 100, 'Took the profit on prime cost.', 'The profit is on the full cost, overheads included.', true),
        err(works, 'Quoted the cost without any profit.', 'The profit wanted must be added.'),
        err(((mat + wages + (mat * fp) / 100) * (100 + pp)) / 100, 'Took the overheads on material.', 'The base given is direct wages.'),
        err(priceFromProfitOnSales(works, pp), 'Took the profit as a percentage of the price.', 'The profit wanted is on cost.'),
      ],
    };
  },
  check(q) {
    const [mat = NaN, wages = NaN] = amounts(q);
    const [fp = NaN, pp = NaN] = percents(q);
    return (mat + wages + (wages * fp) / 100) * (1 + pp / 100);
  },
});

const OTHER = 'Administration, selling and distribution overheads';

export const tenderFromRatesTemplate = figureTemplate({
  id: 'C05.tender-from-last-years-rates',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [w0, m0] = [rng.step(100000, 240000, 10000), rng.step(120000, 300000, 10000)];
    const [fp, op, pp] = [rng.pick([40, 50, 60, 80]), rng.pick([10, 20, 25]), rng.pick([10, 20, 25])];
    const f0 = (w0 * fp) / 100;
    const works0 = m0 + w0 + f0;
    const o0 = (works0 * op) / 100;
    const [m1, w1] = [rng.step(10000, 40000, 1000), rng.step(5000, 25000, 1000)];
    // All the later overheads share one base here, so they can be passed to the engine together.
    const e = estimate({ material: m1, directWages: w1, factoryPctOfWages: fp, sellingPctOfWorks: op, profitPct: pp, profitOn: 'price' });
    if (![o0, e.costOfSales, e.price].every(Number.isInteger)) return null;
    const prime = m1 + w1;
    return {
      text: `Last year’s figures of a factory are shown below. It is preparing a tender for a job that needs direct material of ${rupees(m1)} and direct wages of ${rupees(w1)}. Using last year’s overhead rates, what price gives a profit of ${pp}% on the price?`,
      tables: [money([['Direct material used', m0], ['Direct wages', w0], ['Factory overheads', f0], [OTHER, o0]], ['Last year', 'Amount'])],
      conventions: ['Factory overheads are a percentage of direct wages, and the other overheads a percentage of works cost. There were no stocks.'],
      hints: ['Find the two rates from last year’s figures.', `Then the cost of the job is ${100 - pp}% of the price.`],
      working: [
        { title: 'Rates', text: `${rupees(f0)} ÷ ${rupees(w0)} = ${fp}% of wages; ${rupees(o0)} ÷ ${rupees(works0)} = ${op}% of works cost` },
        { title: 'Works cost of the job', text: `${rupees(m1)} + ${rupees(w1)} + ${rupees((w1 * fp) / 100)} = ${rupees(e.worksCost)}` },
        { title: 'Cost of sales', text: `${rupees(e.worksCost)} + ${rupees((e.worksCost * op) / 100)} = ${rupees(e.costOfSales)}` },
        { title: 'Price', text: `${rupees(e.costOfSales)} × 100 ÷ ${100 - pp} = ${rupees(e.price)}` },
      ],
      explanation: `The job will cost ${rupees(e.costOfSales)}. For a profit of ${pp}% on the price, the tender should be ${rupees(e.price)}.`,
      answer: e.price,
      errors: [
        err(priceFromProfitOnCost(e.costOfSales, pp), `Added ${pp}% of the cost.`, 'The profit is a percentage of the price.', true),
        err(priceFromProfitOnSales(e.worksCost, pp), 'Left out the overheads after works cost.', 'The price must recover them too.'),
        err(priceFromProfitOnSales(prime * (1 + op / 100), pp), 'Left out the factory overheads.', 'They are part of the cost of the job.'),
        err(e.costOfSales, 'Quoted the cost without any profit.', 'The profit wanted must be included.'),
      ],
    };
  },
  check(q) {
    const [m = NaN, w = NaN] = amounts(q);
    const [m0, w0, f0, o0] = ['Direct material used', 'Direct wages', 'Factory overheads', OTHER].map((l) => val(q, l)) as [number, number, number, number];
    const works = m + w + (w * f0) / w0;
    return ((works + (works * o0) / (m0 + w0 + f0)) * 100) / (100 - (percents(q)[0] ?? NaN));
  },
});

export const materialLimitTemplate = figureTemplate({
  id: 'C05.most-that-material-may-cost',
  conceptId: 'c7',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const price = rng.step(60000, 200000, 5000);
    const [pp, fp] = [rng.pick([10, 20, 25]), rng.pick([40, 50, 60, 80])];
    const wages = rng.step(Math.ceil(price / 10000) * 1000, Math.floor(price / 4000) * 1000, 1000);
    const cost = (price * (100 - pp)) / 100;
    const fo = (wages * fp) / 100;
    const answer = cost - wages - fo;
    if (!Number.isInteger(cost) || answer < price * 0.15) return null;
    return {
      text: `A customer will pay no more than ${rupees(price)} for a job. The maker wants a profit of ${pp}% on the price. Direct wages will be ${rupees(wages)} and factory overheads ${fp}% of direct wages. What is the most that the direct material may cost?`,
      conventions: ['There are no other costs.'],
      hints: ['Take the profit off the price to find the cost allowed.', 'Then take off the wages and the overheads.'],
      working: [
        { title: 'Cost allowed', text: `${rupees(price)} - ${pp}% of it, ${rupees(price - cost)} = ${rupees(cost)}` },
        { title: 'Wages and overheads', text: `${rupees(wages)} + ${rupees(fo)} = ${rupees(wages + fo)}` },
        { title: 'Left for material', text: `${rupees(cost)} - ${rupees(wages + fo)} = ${rupees(answer)}` },
      ],
      explanation: `The whole job may cost ${rupees(cost)}. Wages and overheads take ${rupees(wages + fo)}, which leaves ${rupees(answer)} for material.`,
      answer,
      errors: [
        err((price * 100) / (100 + pp) - wages - fo, 'Took the profit as a percentage of cost.', 'The profit wanted is on the price.', true),
        err(cost - wages, 'Left out the factory overheads.', 'They too must be met out of the cost allowed.'),
        err(price - wages - fo, 'Left nothing for the profit.', 'The profit must be taken off the price first.'),
        err(price - wages - fo - ((wages + fo) * pp) / 100, 'Took the profit on wages and overheads only.', 'The profit is on the whole price.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, wages = NaN] = amounts(q);
    const [pp = NaN, fp = NaN] = percents(q);
    return price * (1 - pp / 100) - wages * (1 + fp / 100);
  },
});

export const figureTemplates: Template[] = [
  worksWithWipTemplate,
  worksFromElementsTemplate,
  missingWipTemplate,
  goodsSoldTemplate,
  productionFromSoldTemplate,
  closingUnitsTemplate,
  closingValueTemplate,
  soldWithOpeningUnitsTemplate,
  unitCostTemplate,
  profitPerUnitTemplate,
  priceOnCostTemplate,
  priceOnSalesTemplate,
  convertProfitTemplate,
  salesFromStocksTemplate,
  profitTemplate,
  profitFromUnitsTemplate,
  quoteTemplate,
  tenderFromRatesTemplate,
  materialLimitTemplate,
] as Template[];
