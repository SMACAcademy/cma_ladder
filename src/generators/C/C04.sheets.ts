/**
 * C04 cost sheets to be written out: from the direct costs to works cost, a job built with overhead
 * rates, and a full sheet from a list that also holds items to be left out.
 */
import type { FormatQuestion } from '@/content/types';
import { costSheet } from '@/engine/costing/costSheet';
import { rich } from '@/content/rich';
import { withRetries, type Body, err, meta, money, percents, amounts, pickFirm, pickMonth, row, rupees, sheetBody, sheetOk, total, val, valOr0, type Head } from './costing.shared';
import type { Template } from '../api';
import { PRACTICE } from '../shared/accountsBody';
import { ADMIN, ADMIN_NOTE, EXCLUDED, FACTORY, NO_STOCKS, SELLING, low, rowsOf, some, total2 } from './sheet.shared';

const SD = 'Selling and distribution overheads';
const COLUMNS = ['Amount (₹)'];
const HOW = 'Enter deductions as plain figures under a label that begins with “Less”.';

// ---------------------------------------------------------------- material to works cost

const h1: Head = { id: 'C04.sheet-to-works-cost', conceptId: 'c2', difficulty: 'medium', version: 2 };

interface Works { o: number; p: number; ci: number; c: number; w: number; x: number; fo: number }
function worksRows(d: Works) {
  const s = costSheet({ material: { opening: d.o, purchases: d.p, carriageInward: d.ci, closing: d.c }, directWages: d.w, directExpenses: d.x, factoryOverheads: d.fo });
  return [
    row('Opening stock of raw material', d.o),
    row('Purchases of raw material', d.p),
    row('Freight on raw material', d.ci),
    row('Less: Closing stock of raw material', d.c),
    total('Material consumed', s.materialConsumed),
    row('Direct wages', d.w),
    row('Direct expenses', d.x),
    total('Prime cost', s.primeCost),
    row('Factory overheads', d.fo),
    total('Works cost', s.worksCost),
  ];
}

export const worksSheetTemplate: Template<FormatQuestion> = {
  ...meta(h1, 'format', 5),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const d: Works = {
      o: rng.step(15000, 50000, 1000), p: rng.step(110000, 260000, 1000), ci: rng.step(3000, 12000, 500), c: rng.step(15000, 50000, 1000),
      w: rng.step(50000, 120000, 1000), x: rng.step(4000, 18000, 500), fo: rng.step(30000, 80000, 1000),
    };
    if (d.o === d.c) return null;
    const s = costSheet({ material: { opening: d.o, purchases: d.p, carriageInward: d.ci, closing: d.c }, directWages: d.w, directExpenses: d.x, factoryOverheads: d.fo });
    return sheetBody(rng, {
      prompt: rich(`From these figures of ${f} for ${m}, prepare a cost sheet up to the works cost, showing the material consumed and the prime cost. ${HOW}`, [
        money([
          ['Purchases of raw material', d.p], ['Direct wages', d.w], ['Opening stock of raw material', d.o], ['Closing stock of raw material', d.c],
          ['Factory overheads', d.fo], ['Freight on raw material', d.ci], ['Direct expenses', d.x],
        ]),
      ]),
      conventions: ['There was no opening or closing work in progress.', PRACTICE],
      hints: ['Start with the four figures of raw material.', 'Prime cost holds direct costs only.'],
      working: [
        { title: 'Material consumed', text: `${rupees(d.o)} + ${rupees(d.p)} + ${rupees(d.ci)} - ${rupees(d.c)} = ${rupees(s.materialConsumed)}` },
        { title: 'Prime cost', text: `${rupees(s.materialConsumed)} + ${rupees(d.w)} + ${rupees(d.x)} = ${rupees(s.primeCost)}` },
        { title: 'Works cost', text: `${rupees(s.primeCost)} + ${rupees(d.fo)} = ${rupees(s.worksCost)}` },
      ],
      explanation: `Material consumed is ${rupees(s.materialConsumed)}, prime cost ${rupees(s.primeCost)} and works cost ${rupees(s.worksCost)}.`,
      title: `Cost sheet for ${m}`,
      columns: COLUMNS,
      answer: worksRows(d),
      distractors: ['Less: Opening stock of raw material', 'Closing stock of raw material', 'Cost of production', 'Cost of sales'],
      errors: [
        err('Less: Closing stock of raw material', 'Added the closing stock instead of deducting it.', 'Material still in the store has not been used.', true),
        err('Prime cost', 'Left the direct expenses out of prime cost.', 'They are the third direct cost.'),
        err('Material consumed', 'Left the freight out of the cost of material.', 'It is paid to bring the material in.'),
      ],
    });
  }),
  verify: (q) =>
    sheetOk(q, worksRows({
      o: val(q, 'Opening stock of raw material'), p: val(q, 'Purchases of raw material'), ci: val(q, 'Freight on raw material'), c: val(q, 'Closing stock of raw material'),
      w: val(q, 'Direct wages'), x: val(q, 'Direct expenses'), fo: val(q, 'Factory overheads'),
    })),
};

// ---------------------------------------------------------------- a job built with rates

const h2: Head = { id: 'C04.sheet-with-overhead-rates', conceptId: 'c4', difficulty: 'medium', version: 2 };

interface Rates { m: number; w: number; fp: number; ap: number; sp: number }
function ratesSheet(d: Rates) {
  const factoryOverheads = (d.w * d.fp) / 100;
  const works = d.m + d.w + factoryOverheads;
  return { factoryOverheads, administration: (works * d.ap) / 100, sellingDistribution: (works * d.sp) / 100, ...costSheet({ material: d.m, directWages: d.w, factoryOverheads, administration: (works * d.ap) / 100, sellingDistribution: (works * d.sp) / 100 }) };
}
function ratesRows(d: Rates) {
  const s = ratesSheet(d);
  return [
    row('Direct material', d.m), row('Direct wages', d.w), total('Prime cost', s.primeCost),
    row('Factory overheads', s.factoryOverheads), total('Works cost', s.worksCost),
    row(ADMIN, s.administration), total('Cost of production', s.costOfProduction),
    row(SD, s.sellingDistribution), total('Cost of sales', s.costOfSales),
  ];
}

export const ratesSheetTemplate: Template<FormatQuestion> = {
  ...meta(h2, 'format', 5),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const d: Rates = { m: rng.step(20000, 90000, 1000), w: rng.step(10000, 60000, 1000), fp: rng.pick([40, 50, 60, 80]), ap: rng.pick([10, 15, 20]), sp: rng.pick([5, 10]) };
    if (d.ap === d.sp) return null;
    const s = ratesSheet(d);
    return sheetBody(rng, {
      prompt: rich(
        `A job uses direct material of ${rupees(d.m)} and direct wages of ${rupees(d.w)}. Factory overheads are ${d.fp}% of direct wages, administration overheads ${d.ap}% of works cost, and selling and distribution overheads ${d.sp}% of works cost. Prepare the cost sheet of the job up to the cost of sales.`,
      ),
      conventions: [ADMIN_NOTE, 'There are no stocks, so the cost of goods sold is not shown separately.', PRACTICE],
      hints: ['Two of the three percentages are on works cost.'],
      working: [
        { title: 'Factory overheads', text: `${d.fp}% of ${rupees(d.w)} = ${rupees(s.factoryOverheads)}; works cost ${rupees(s.worksCost)}` },
        { title: 'Administration', text: `${d.ap}% of ${rupees(s.worksCost)} = ${rupees(s.administration)}` },
        { title: 'Selling and distribution', text: `${d.sp}% of ${rupees(s.worksCost)} = ${rupees(s.sellingDistribution)}` },
        { title: 'Cost of sales', text: `${rupees(s.costOfProduction)} + ${rupees(s.sellingDistribution)} = ${rupees(s.costOfSales)}` },
      ],
      explanation: `Works cost is ${rupees(s.worksCost)}, cost of production ${rupees(s.costOfProduction)} and cost of sales ${rupees(s.costOfSales)}.`,
      title: 'Cost sheet of the job',
      columns: COLUMNS,
      answer: ratesRows(d),
      distractors: ['Conversion cost', 'Indirect material', 'Profit'],
      errors: [
        err(ADMIN, 'Took the percentage on direct wages.', 'Administration overheads are a percentage of works cost.', true),
        err(SD, 'Took the percentage on the cost of production.', 'The question gives works cost as the base.'),
        err('Factory overheads', 'Took the percentage on prime cost.', 'The question gives direct wages as the base.'),
      ],
    });
  }),
  verify(q) {
    const [m = NaN, w = NaN] = amounts(q);
    const [fp = NaN, ap = NaN, sp = NaN] = percents(q);
    return sheetOk(q, ratesRows({ m, w, fp, ap, sp }));
  },
};

// ---------------------------------------------------------------- the full sheet, with items to leave out

const h3: Head = { id: 'C04.full-sheet-from-a-list', conceptId: 'c6', difficulty: 'complex', version: 2 };

type Line = [string, number];
function fullRows(m: number, w: number, x: number, fo: Line[], adm: number, sd: Line[]) {
  const s = costSheet({ material: m, directWages: w, directExpenses: x, factoryOverheads: total2(fo), administration: adm, sellingDistribution: total2(sd) });
  return [
    row('Direct material used', m), row('Direct wages', w), row('Royalty on units made', x), total('Prime cost', s.primeCost),
    ...fo.map(([l, n]) => row(l, n)), total('Works cost', s.worksCost),
    row(ADMIN, adm), total('Cost of production', s.costOfProduction),
    ...sd.map(([l, n]) => row(l, n)), total('Cost of sales', s.costOfSales),
  ];
}
const inOrder = (labels: readonly string[], all: readonly string[]) => all.filter((l) => labels.includes(l));

export const fullSheetTemplate: Template<FormatQuestion> = {
  ...meta(h3, 'format', 8),
  generate: withRetries((rng): Body<FormatQuestion> | null => {
    const f = pickFirm(rng);
    const [m, w, x, adm] = [rng.step(90000, 220000, 1000), rng.step(50000, 120000, 1000), rng.step(5000, 20000, 500), rng.step(12000, 34000, 1000)];
    const fo = rowsOf(inOrder(some(rng, FACTORY, 3), FACTORY), () => rng.step(6000, 30000, 500));
    const sd = rowsOf(inOrder(some(rng, SELLING, 2), SELLING), () => rng.step(5000, 24000, 500));
    const out = rowsOf(some(rng, EXCLUDED, 2), () => rng.step(6000, 26000, 500));
    const s = costSheet({ material: m, directWages: w, directExpenses: x, factoryOverheads: total2(fo), administration: adm, sellingDistribution: total2(sd) });
    const [a, b] = out as [Line, Line];
    return sheetBody(rng, {
      prompt: rich(`The accounts of ${f} for the year ended 31 March 2027 show the items below. Prepare the cost sheet, showing prime cost, works cost, cost of production and cost of sales. Leave out any item that does not belong in a cost sheet.`, [
        money(rng.shuffle<Line>([['Direct material used', m], ['Direct wages', w], ['Royalty on units made', x], [ADMIN, adm], ...fo, ...sd, ...out])),
      ]),
      conventions: [ADMIN_NOTE, `${NO_STOCKS} The cost of goods sold is therefore not shown separately.`, PRACTICE],
      hints: ['Sort the items into five groups first: direct, factory, administration, selling and distribution, and left out.', 'Two items are left out.'],
      working: [
        { title: 'Prime cost', text: `${rupees(m)} + ${rupees(w)} + ${rupees(x)} = ${rupees(s.primeCost)}` },
        { title: 'Works cost', text: `Factory overheads ${rupees(total2(fo))}; ${rupees(s.primeCost)} + ${rupees(total2(fo))} = ${rupees(s.worksCost)}` },
        { title: 'Cost of production', text: `${rupees(s.worksCost)} + ${rupees(adm)} = ${rupees(s.costOfProduction)}` },
        { title: 'Cost of sales', text: `${rupees(s.costOfProduction)} + ${rupees(total2(sd))} = ${rupees(s.costOfSales)}` },
        { title: 'Left out', text: `${a[0]} and ${low(b[0])}` },
      ],
      explanation: `The cost of sales is ${rupees(s.costOfSales)}. ${a[0]} and ${low(b[0])} are not costs of making or selling.`,
      title: 'Cost sheet for the year ended 31 March 2027',
      columns: COLUMNS,
      answer: fullRows(m, w, x, fo, adm, sd),
      distractors: [...EXCLUDED, 'Conversion cost', 'Profit'],
      errors: [
        err('Cost of sales', `Included ${low(a[0])} or ${low(b[0])}.`, 'Financial items and shares of profit never enter a cost sheet.', true),
        err('Prime cost', 'Left the royalty out of prime cost.', 'A royalty on each unit made is a direct expense.'),
        err('Works cost', 'Added the administration overheads before works cost.', 'Works cost holds the costs of the factory only.'),
      ],
    });
  }),
  verify(q) {
    const lines = (labels: readonly string[]): Line[] => labels.filter((l) => valOr0(q, l) > 0).map((l) => [l, val(q, l)]);
    return sheetOk(q, fullRows(val(q, 'Direct material used'), val(q, 'Direct wages'), val(q, 'Royalty on units made'), lines(FACTORY), val(q, ADMIN), lines(SELLING)));
  },
};

export const sheetTemplates: Template[] = [worksSheetTemplate, ratesSheetTemplate, fullSheetTemplate] as Template[];
