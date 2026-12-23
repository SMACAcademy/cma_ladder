/**
 * C05 cost sheets to be written out: from prime cost to the cost of goods sold, a sheet with cost
 * per unit, the full sheet with every stock down to profit, and an estimate for a tender.
 */
import { rich } from '@/content/rich';
import type { FormatQuestion } from '@/content/types';
import { costSheet, estimate, type CostSheetInput } from '@/engine/costing/costSheet';
import type { Template } from '../api';
import { PRACTICE } from '../shared/accountsBody';
import { amounts, count, err, grab, meta, money, percents, pickFirm, pickProduct, row, rupees, sheetBody, sheetOk, total, val, withRetries, type Body } from './costing.shared';
import { ADMIN, ADMIN_NOTE } from './sheet.shared';

const SD = 'Selling and distribution overheads';
const OW = 'Opening work in progress';
const CW = 'Closing work in progress';
const OF = 'Opening stock of finished goods';
const CF = 'Closing stock of finished goods';
const OR = 'Opening stock of raw material';
const CR = 'Closing stock of raw material';
const COLUMNS = ['Amount (₹)'];
const LESS = 'Enter deductions as plain figures under a label that begins with “Less”.';
const VALUES = 'Work in progress is valued at works cost and finished goods at cost of production.';

// ---------------------------------------------------------------- prime cost to cost of goods sold

interface Mid { prime: number; fo: number; ow: number; cw: number; adm: number; of: number; cf: number }
const midSheet = (d: Mid) =>
  costSheet({ material: 0, directWages: d.prime, factoryOverheads: d.fo, workInProgress: { opening: d.ow, closing: d.cw }, administration: d.adm, finishedGoods: { opening: d.of, closing: d.cf } });
function midRows(d: Mid) {
  const s = midSheet(d);
  return [
    row('Prime cost', d.prime), row('Factory overheads', d.fo), row(OW, d.ow), row(`Less: ${CW}`, d.cw), total('Works cost', s.worksCost),
    row(ADMIN, d.adm), total('Cost of production', s.costOfProduction),
    row(OF, d.of), row(`Less: ${CF}`, d.cf), total('Cost of goods sold', s.costOfGoodsSold),
  ];
}

export const midSheetTemplate: Template<FormatQuestion> = {
  ...meta({ id: 'C05.sheet-to-goods-sold', conceptId: 'c2', difficulty: 'medium', version: 2 }, 'format', 5),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const f = pickFirm(rng);
    const stock = () => rng.step(12000, 55000, 1000);
    const d: Mid = { prime: rng.step(180000, 380000, 1000), fo: rng.step(40000, 95000, 1000), ow: stock(), cw: stock(), adm: rng.step(15000, 42000, 1000), of: stock(), cf: stock() };
    if (d.ow === d.cw || d.of === d.cf) return null;
    const s = midSheet(d);
    return sheetBody(rng, {
      prompt: rich(`From these figures of ${f} for the year ended 31 March 2027, continue the cost sheet from prime cost to the cost of goods sold. ${LESS}`, [
        money([['Prime cost', d.prime], [ADMIN, d.adm], ['Factory overheads', d.fo], [CF, d.cf], [OF, d.of], [CW, d.cw], [OW, d.ow]]),
      ]),
      conventions: [VALUES, ADMIN_NOTE, PRACTICE],
      hints: ['Work in progress is adjusted before works cost, finished goods after the cost of production.'],
      working: [
        { title: 'Works cost', text: `${rupees(d.prime)} + ${rupees(d.fo)} + ${rupees(d.ow)} - ${rupees(d.cw)} = ${rupees(s.worksCost)}` },
        { title: 'Cost of production', text: `${rupees(s.worksCost)} + ${rupees(d.adm)} = ${rupees(s.costOfProduction)}` },
        { title: 'Cost of goods sold', text: `${rupees(s.costOfProduction)} + ${rupees(d.of)} - ${rupees(d.cf)} = ${rupees(s.costOfGoodsSold)}` },
      ],
      explanation: `Works cost is ${rupees(s.worksCost)}, cost of production ${rupees(s.costOfProduction)} and cost of goods sold ${rupees(s.costOfGoodsSold)}.`,
      title: 'Cost sheet for the year ended 31 March 2027',
      columns: COLUMNS,
      answer: midRows(d),
      distractors: [`Less: ${OW}`, `Less: ${OF}`, CW, CF, 'Cost of sales'],
      errors: [
        err('Works cost', 'Adjusted the work in progress after works cost.', 'It is valued at works cost, so it is adjusted before that total.', true),
        err(`Less: ${CF}`, 'Added the closing stock of finished goods.', 'Those goods have not been sold.'),
        err(`Less: ${CW}`, 'Added the closing work in progress.', 'That work is not yet complete.'),
      ],
    });
  }),
  verify: (q) =>
    sheetOk(q, midRows({ prime: val(q, 'Prime cost'), fo: val(q, 'Factory overheads'), ow: val(q, OW), cw: val(q, CW), adm: val(q, ADMIN), of: val(q, OF), cf: val(q, CF) })),
};

// ---------------------------------------------------------------- total and per unit

interface PerUnit { n: number; mat: number; wages: number; fo: number; adm: number; sd: number; price: number }
/** Everything here is per unit; the totals are the same sheet for all the units. */
function perUnitRows(d: PerUnit) {
  const one = costSheet({ material: d.mat, directWages: d.wages, factoryOverheads: d.fo, administration: d.adm, sellingDistribution: d.sd, sales: d.price });
  const both = (x: number) => [Math.round(x * d.n), Math.round(x)] as const;
  return [
    row('Direct material used', ...both(d.mat)), row('Direct wages', ...both(d.wages)), total('Prime cost', ...both(one.primeCost)),
    row('Factory overheads', ...both(d.fo)), total('Works cost', ...both(one.worksCost)),
    row(ADMIN, ...both(d.adm)), total('Cost of production', ...both(one.costOfProduction)),
    row(SD, ...both(d.sd)), total('Cost of sales', ...both(one.costOfSales)),
    row('Profit', ...both(one.profit ?? NaN)), total('Sales', ...both(d.price)),
  ];
}

export const perUnitSheetTemplate: Template<FormatQuestion> = {
  ...meta({ id: 'C05.sheet-with-cost-per-unit', conceptId: 'c4', difficulty: 'medium', version: 2 }, 'format', 6),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const d: PerUnit = { n: rng.step(500, 3000, 100), mat: rng.int(40, 110), wages: rng.int(25, 70), fo: rng.int(15, 45), adm: rng.int(6, 20), sd: rng.int(5, 18), price: 0 };
    const cost = d.mat + d.wages + d.fo + d.adm + d.sd;
    d.price = cost + rng.int(12, 50);
    return sheetBody(rng, {
      prompt: rich(`${f} made and sold ${count(d.n)} ${p.many} in the month at ${rupees(d.price)} each. Prepare a cost sheet that shows the total and the cost per unit, down to profit and sales.`, [
        money([['Direct material used', d.mat * d.n], ['Direct wages', d.wages * d.n], ['Factory overheads', d.fo * d.n], [ADMIN, d.adm * d.n], [SD, d.sd * d.n]]),
      ]),
      conventions: [ADMIN_NOTE, 'There are no stocks, so the cost of goods sold is not shown separately.', PRACTICE],
      hints: ['Divide each total by the number of units.', 'Sales are the units times the price; profit is what is left after the cost of sales.'],
      working: [
        { title: 'Cost of sales', text: `${rupees(cost * d.n)} in total, ${rupees(cost)} a unit` },
        { title: 'Sales', text: `${count(d.n)} × ${rupees(d.price)} = ${rupees(d.price * d.n)}` },
        { title: 'Profit', text: `${rupees(d.price)} - ${rupees(cost)} = ${rupees(d.price - cost)} a unit, ${rupees((d.price - cost) * d.n)} in total` },
      ],
      explanation: `Each unit costs ${rupees(cost)} and sells for ${rupees(d.price)}: a profit of ${rupees(d.price - cost)} a unit and ${rupees((d.price - cost) * d.n)} in all.`,
      title: `Cost sheet for ${count(d.n)} units`,
      columns: ['Total (₹)', 'Per unit (₹)'],
      answer: perUnitRows(d),
      distractors: ['Conversion cost', 'Loss', CF],
      errors: [
        err('Profit', 'Found the profit from the cost of production.', 'Selling and distribution overheads must be deducted as well.', true),
        err('Cost of production', 'Included the selling and distribution overheads.', 'They come after the cost of production.'),
        err('Works cost', 'Added the administration overheads before works cost.', 'Works cost holds the costs of the factory only.'),
      ],
    });
  }),
  verify(q) {
    const n = grab(q, /sold ([\d,]+)/);
    const per = (l: string) => val(q, l) / n;
    return sheetOk(q, perUnitRows({ n, mat: per('Direct material used'), wages: per('Direct wages'), fo: per('Factory overheads'), adm: per(ADMIN), sd: per(SD), price: amounts(q)[0] ?? NaN }));
  },
};

// ---------------------------------------------------------------- every stock, down to profit

interface Full { or: number; pu: number; cr: number; w: number; fo: number; ow: number; cw: number; adm: number; of: number; cf: number; sd: number; sales: number }
const input = (d: Full): CostSheetInput => ({
  material: { opening: d.or, purchases: d.pu, closing: d.cr }, directWages: d.w, factoryOverheads: d.fo, workInProgress: { opening: d.ow, closing: d.cw },
  administration: d.adm, finishedGoods: { opening: d.of, closing: d.cf }, sellingDistribution: d.sd, sales: d.sales,
});
function fullRows(d: Full) {
  const s = costSheet(input(d));
  return [
    row(OR, d.or), row('Purchases of raw material', d.pu), row(`Less: ${CR}`, d.cr), total('Material consumed', s.materialConsumed),
    row('Direct wages', d.w), total('Prime cost', s.primeCost),
    row('Factory overheads', d.fo), row(OW, d.ow), row(`Less: ${CW}`, d.cw), total('Works cost', s.worksCost),
    row(ADMIN, d.adm), total('Cost of production', s.costOfProduction),
    row(OF, d.of), row(`Less: ${CF}`, d.cf), total('Cost of goods sold', s.costOfGoodsSold),
    row(SD, d.sd), total('Cost of sales', s.costOfSales),
    row('Profit', s.profit), total('Sales', d.sales),
  ];
}

export const fullSheetTemplate: Template<FormatQuestion> = {
  ...meta({ id: 'C05.full-sheet-to-profit', conceptId: 'c6', difficulty: 'complex', version: 2 }, 'format', 10),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const f = pickFirm(rng);
    const stock = () => rng.step(12000, 50000, 1000);
    const d: Full = {
      or: stock(), pu: rng.step(150000, 320000, 1000), cr: stock(), w: rng.step(70000, 160000, 1000), fo: rng.step(40000, 90000, 1000), ow: stock(), cw: stock(),
      adm: rng.step(15000, 40000, 1000), of: stock(), cf: stock(), sd: rng.step(15000, 40000, 1000), sales: 0,
    };
    if (d.or === d.cr || d.ow === d.cw || d.of === d.cf) return null;
    d.sales = costSheet(input(d)).costOfSales + rng.step(40000, 120000, 1000);
    const s = costSheet(input(d));
    return sheetBody(rng, {
      prompt: rich(`From these figures of ${f} for the year ended 31 March 2027, prepare a cost sheet down to profit and sales. ${LESS}`, [
        money([
          [OR, d.or], [CR, d.cr], [OW, d.ow], [CW, d.cw], [OF, d.of], [CF, d.cf], ['Purchases of raw material', d.pu],
          ['Direct wages', d.w], ['Factory overheads', d.fo], [ADMIN, d.adm], [SD, d.sd], ['Sales', d.sales],
        ]),
      ]),
      conventions: [VALUES, ADMIN_NOTE, PRACTICE],
      hints: ['Each pair of stocks has its own place: raw material first, then work in progress, then finished goods.', 'Write the totals in order before filling in the figures.'],
      working: [
        { title: 'Material consumed', text: `${rupees(d.or)} + ${rupees(d.pu)} - ${rupees(d.cr)} = ${rupees(s.materialConsumed)}; prime cost ${rupees(s.primeCost)}` },
        { title: 'Works cost', text: `${rupees(s.primeCost)} + ${rupees(d.fo)} + ${rupees(d.ow)} - ${rupees(d.cw)} = ${rupees(s.worksCost)}` },
        { title: 'Cost of production', text: `${rupees(s.worksCost)} + ${rupees(d.adm)} = ${rupees(s.costOfProduction)}` },
        { title: 'Cost of goods sold', text: `${rupees(s.costOfProduction)} + ${rupees(d.of)} - ${rupees(d.cf)} = ${rupees(s.costOfGoodsSold)}` },
        { title: 'Profit', text: `Cost of sales ${rupees(s.costOfSales)}; ${rupees(d.sales)} - ${rupees(s.costOfSales)} = ${rupees(s.profit ?? NaN)}` },
      ],
      explanation: `The cost of sales is ${rupees(s.costOfSales)} and the profit is ${rupees(s.profit ?? NaN)}.`,
      title: 'Cost sheet for the year ended 31 March 2027',
      columns: COLUMNS,
      answer: fullRows(d),
      distractors: [`Less: ${OR}`, `Less: ${OF}`, 'Conversion cost', 'Loss'],
      errors: [
        err('Works cost', 'Adjusted the work in progress after works cost.', 'It is valued at works cost, so it is adjusted before that total.', true),
        err(`Less: ${CF}`, 'Added the closing stock of finished goods.', 'Those goods have not been sold.'),
        err('Material consumed', 'Took the purchases as the material consumed.', 'The stocks of raw material must be adjusted.'),
        err('Profit', 'Left out the selling and distribution overheads.', 'Profit is sales less the cost of sales.'),
      ],
    });
  }),
  verify: (q) =>
    sheetOk(q, fullRows({
      or: val(q, OR), pu: val(q, 'Purchases of raw material'), cr: val(q, CR), w: val(q, 'Direct wages'), fo: val(q, 'Factory overheads'), ow: val(q, OW), cw: val(q, CW),
      adm: val(q, ADMIN), of: val(q, OF), cf: val(q, CF), sd: val(q, SD), sales: val(q, 'Sales'),
    })),
};

// ---------------------------------------------------------------- an estimate for a tender

interface Tender { m: number; w: number; fp: number; ap: number; sp: number; pp: number; on: 'cost' | 'price' }
const quote = (d: Tender) =>
  estimate({ material: d.m, directWages: d.w, factoryPctOfWages: d.fp, administrationPctOfWorks: d.ap, sellingPctOfWorks: d.sp, profitPct: d.pp, profitOn: d.on });
function tenderRows(d: Tender) {
  const e = quote(d);
  return [
    row('Direct material', d.m), row('Direct wages', d.w), total('Prime cost', e.primeCost),
    row('Factory overheads', e.worksCost - e.primeCost), total('Works cost', e.worksCost),
    row(ADMIN, e.costOfProduction - e.worksCost), total('Cost of production', e.costOfProduction),
    row(SD, e.costOfSales - e.costOfGoodsSold), total('Cost of sales', e.costOfSales),
    row('Profit', e.profit), total('Price to quote', e.price),
  ];
}

export const tenderSheetTemplate: Template<FormatQuestion> = {
  ...meta({ id: 'C05.estimate-for-a-tender', conceptId: 'c7', difficulty: 'complex', version: 2 }, 'format', 8),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const d: Tender = {
      m: rng.step(20000, 90000, 1000), w: rng.step(10000, 60000, 1000), fp: rng.pick([40, 50, 60, 80]), ap: rng.pick([10, 15, 20]), sp: rng.pick([5, 10]),
      pp: rng.pick([10, 20, 25]), on: rng.pick(['cost', 'price'] as const),
    };
    if (d.ap === d.sp) return null;
    const e = quote(d);
    if (!Number.isInteger(Math.round(e.price * 1e6) / 1e6)) return null;
    const base = d.on === 'cost' ? 'on cost' : 'on the price quoted';
    return sheetBody(rng, {
      prompt: rich(
        `A tender is to be sent for a job that will need direct material of ${rupees(d.m)} and direct wages of ${rupees(d.w)}. Factory overheads are ${d.fp}% of direct wages, administration overheads ${d.ap}% of works cost, and selling and distribution overheads ${d.sp}% of works cost. A profit of ${d.pp}% ${base} is wanted. Prepare the estimated cost sheet down to the price to quote.`,
      ),
      conventions: [ADMIN_NOTE, 'There are no stocks, so the cost of goods sold is not shown separately.', PRACTICE],
      hints: ['Check the base of each percentage before using it.', d.on === 'cost' ? 'Take the cost of sales as 100.' : `Take the price as 100. The cost of sales is then ${100 - d.pp}.`],
      working: [
        { title: 'Works cost', text: `${rupees(d.m)} + ${rupees(d.w)} + ${rupees(e.worksCost - e.primeCost)} = ${rupees(e.worksCost)}` },
        { title: 'Cost of sales', text: `${rupees(e.worksCost)} + ${rupees(e.costOfProduction - e.worksCost)} + ${rupees(e.costOfSales - e.costOfGoodsSold)} = ${rupees(e.costOfSales)}` },
        { title: 'Price', text: `${rupees(e.costOfSales)} × ${d.on === 'cost' ? `${100 + d.pp} ÷ 100` : `100 ÷ ${100 - d.pp}`} = ${rupees(e.price)}` },
      ],
      explanation: `The job is expected to cost ${rupees(e.costOfSales)}. With a profit of ${rupees(e.profit)} the price to quote is ${rupees(e.price)}.`,
      title: 'Estimated cost sheet',
      columns: COLUMNS,
      answer: tenderRows(d),
      distractors: ['Conversion cost', 'Cost of purchases', 'Loss'],
      errors: [
        err('Profit', d.on === 'cost' ? 'Took the profit as a percentage of the price.' : 'Took the profit as a percentage of the cost.', d.on === 'cost' ? 'The profit wanted is on cost.' : 'The profit wanted is on the price, which is higher than the cost.', true),
        err(SD, 'Took the percentage on the cost of production.', 'The question gives works cost as the base.'),
        err(ADMIN, 'Took the percentage on direct wages.', 'Administration overheads are a percentage of works cost.'),
      ],
    });
  }),
  verify(q) {
    const [m = NaN, w = NaN] = amounts(q);
    const [fp = NaN, ap = NaN, sp = NaN, pp = NaN] = percents(q);
    return sheetOk(q, tenderRows({ m, w, fp, ap, sp, pp, on: /% on cost is wanted/.test(q.prompt.text) ? 'cost' : 'price' }));
  },
};

export const sheetTemplates: Template[] = [midSheetTemplate, perUnitSheetTemplate, fullSheetTemplate, tenderSheetTemplate] as Template[];
