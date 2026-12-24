/** K25.d1: one month in three sets of backflush books beside full costing. The cheapest books that keep within the owner's limit are not always the same. */
import { backflush, fullCostStock } from '@/engine/strategic/backflush';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = [['stoves', 'stove'], ['bicycle pumps', 'pump'], ['wall clocks', 'clock'], ['desk fans', 'fan'], ['tool boxes', 'box'], ['water filters', 'filter']] as const;
const NAMES = ['purchase and completion', 'purchase and sale', 'sale alone'] as const;
const overUnder = (x: number) => (x > 0 ? 'under-allocated' : 'over-allocated');

function build(rng: Rng): DeskSheet | null {
  const [many, one] = rng.pick(GOODS);
  const [m, l, o] = [rng.step(200, 600, 20), rng.step(60, 200, 10), rng.step(80, 240, 10)];
  const c = l + o;
  const made = rng.step(2000, 6000, 100);
  const finished = rng.step(40, 400, 20);
  const sold = made - finished;
  const [wip, done, store] = [rng.step(40, 400, 20), rng.pick([40, 50, 60]), rng.step(40, 400, 20)];
  const bought = (made + wip + store) * m;
  const eq = made + (wip * done) / 100;
  const spent = Math.round((eq * c) / 1000 + rng.pick([-30, -20, -15, 15, 20, 30, 40])) * 1000;
  const p = { bought, made, sold, material: m, conversion: c, spent };
  const books = [backflush('purchase and completion', p), backflush('purchase and sale', p), backflush('sale', p)] as const;
  const full = fullCostStock({ rawMaterial: store * m, inProcess: wip, donePercent: done, finished, material: m, conversion: c });
  const gaps = books.map((b) => full.total - b.stock) as [number, number, number];
  const [A, B] = books;
  if (Math.abs(A.under) < 3000 || !Number.isInteger(full.total) || gaps[0] < 2000) return null;
  // Which books win is drawn first, and the owner's limit is set to fit.
  const win = rng.int(0, 3);
  const bounds = [gaps[0], gaps[1], gaps[2], gaps[2] * 1.6] as const;
  const [low, high] = win === 3 ? [gaps[0] * 0.4, gaps[0]] : [bounds[win] as number, bounds[win + 1] as number];
  const limit = Math.round((low + (high - low) * rng.pick([0.35, 0.5, 0.65])) / 1000) * 1000;
  if (limit <= low * 1.03 || limit >= high * 0.97 || limit < 1000) return null;
  const now = rng.step(60_000, 120_000, 2000);
  const cost = [now - rng.step(16_000, 26_000, 1000), now - rng.step(30_000, 40_000, 1000), now - rng.step(44_000, 56_000, 1000)] as const;
  const fits = gaps.map((g) => g <= limit);
  const best = win === 3 ? null : (2 - [...fits].reverse().indexOf(true));
  if (best !== (win === 3 ? null : win)) return null;
  const pays = (k: number) => inr(cost[k] as number);
  const entry = (rows: [string, number | null, number | null][]) => rows.map(([t, d, k]) => [t, d === null ? '—' : num(d), k === null ? '—' : num(k)]);
  const left = Math.abs(A.under);

  return {
    prompt: {
      text: `${pickFirm(rng)} began to make ${many} in June. Its goods pass the works quickly, and its cost books follow each step at a cost of ${inr(now)} a month. New software can be set to backflush accounting in three ways, and in no other:\n- **Books 1:** trigger points purchase and completion, for ${pays(0)} a month.\n- **Books 2:** trigger points purchase and sale, for ${pays(1)} a month.\n- **Books 3:** the sale alone, for ${pays(2)} a month.\n\nThe owner says: “I will take the cheapest books that leave out no more than **${inr(limit)}** of the stock that full costing at standard cost would show. If none of the three does that, we stay with the present books.” The months to come will be like June.\n\n(a) Show the entries of June in books 1.\n(b) Find the cost of goods sold and the stock of June in books 2 and in books 3. Explain why the cost of goods sold differs from that in books 1.\n(c) Work out the stock in full costing, and what each of the three sets of books leaves out.\n(d) Advise the owner. Name two things that must be watched with your advice.`,
      tables: [
        { caption: `Standard cost of a ${one}`, head: ['Particulars', 'Amount'], rows: [['Material', inr(m)], ['Labour', inr(l)], ['Overhead', inr(o)]] },
        {
          caption: 'June',
          head: ['Particulars', 'Figure'],
          rows: [
            ['Material bought on credit, at standard price', inr(bought)],
            ['Labour and overhead really spent', inr(spent)],
            ['Units finished', num(made)],
            ['Units sold', num(sold)],
            [`Units in process at the end, with all material, ${done}% through conversion`, num(wip)],
          ],
        },
      ],
    },
    conventions: ['There was no stock at the start of June. The rest of the material bought is in the store. Conversion cost that is under- or over-allocated goes to cost of goods sold at the end of the month.'],
    checkpoints: [
      rupeeCheck('left', `Conversion cost ${overUnder(A.under)} in books 1`, left, 'Compare what was spent with what the finished units took over.'),
      rupeeCheck('cogsA', 'Cost of goods sold in books 1', A.cogs, 'Units sold at full standard cost, then the sum that is left over.', (own) => sold * (m + c) + Math.sign(A.under) * (own.left ?? 0)),
      rupeeCheck('cogsB', 'Cost of goods sold in books 2', B.cogs, 'Conversion cost is charged to units sold only. The rest of the spending follows at the month’s end.'),
      rupeeCheck('stockB', 'Stock in books 2', B.stock, 'Material of all that is not sold.'),
      rupeeCheck('full', 'Stock in full costing', full.total, 'Store, units in process with their share of conversion, and finished units.'),
      rupeeCheck('gapB', 'Stock left out by books 2', gaps[1], 'Compare with full costing.', (own) => (own.full ?? 0) - (own.stockB ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Entries in books 1**',
        tables: [
          {
            caption: 'Journal of June',
            head: ['Accounts', 'Dr (₹)', 'Cr (₹)'],
            rows: entry([
              ['Raw and in process', bought, null],
              ['To suppliers (purchase)', null, bought],
              ['Conversion cost', spent, null],
              ['To wages, bank and suppliers (spending)', null, spent],
              [`Finished goods, ${num(made)} × ${inr(m + c)}`, made * (m + c), null],
              [`To raw and in process, ${num(made)} × ${inr(m)}`, null, made * m],
              [`To conversion cost, ${num(made)} × ${inr(c)}`, null, made * c],
              [`Cost of goods sold, ${num(sold)} × ${inr(m + c)}`, sold * (m + c), null],
              ['To finished goods (sale)', null, sold * (m + c)],
              ...(A.under > 0
                ? ([['Cost of goods sold', left, null], ['To conversion cost (under-allocated)', null, left]] as [string, number | null, number | null][])
                : ([['Conversion cost (over-allocated)', left, null], ['To cost of goods sold', null, left]] as [string, number | null, number | null][])),
            ]),
          },
        ],
      },
      {
        text: `Conversion cost: ${inr(spent)} spent and ${inr(made * c)} charged to finished units, so ${inr(left)} is ${overUnder(A.under)}. Cost of goods sold: ${inr(sold * (m + c))} ${A.under > 0 ? '+' : '−'} ${inr(left)} = **${inr(A.cogs)}**. Stock: ${inr(A.materialStock ?? 0)} raw and in process, and ${inr(A.finished ?? 0)} finished.`,
      },
      {
        text: '**(b) and (c) Three sets of books and full costing**',
        tables: [
          statement('June in the three sets of books (₹)', ['Books 1', 'Books 2', 'Books 3'], [
            ['Units sold at standard', ...books.map(() => sold * (m + c))],
            ['Conversion cost spent', ...books.map(() => spent)],
            ['Less: charged to goods', ...books.map((b) => -b.allocated)],
            ['Left over, to cost of goods sold', ...books.map((b) => b.under)],
            ['**Cost of goods sold**', ...books.map((b) => b.cogs)],
            ['Material account', A.materialStock, B.materialStock, 0],
            ['Finished goods account', A.finished, 0, 0],
            ['**Stock in the books**', ...books.map((b) => b.stock)],
            ['Stock in full costing', ...books.map(() => full.total)],
            ['**Left out**', ...gaps],
          ]),
          statement('Stock in full costing (₹)', ['Amount'], [
            [`Store: ${num(store)} sets × ${inr(m)}`, store * m],
            [`In process, material: ${num(wip)} × ${inr(m)}`, wip * m],
            [`In process, conversion: ${num(wip)} × ${done}% × ${inr(c)}`, full.wipConversion],
            [`Finished: ${num(finished)} × ${inr(m + c)}`, full.finished],
            ['**Total**', full.total],
          ]),
        ],
      },
      {
        text: `In books 2 and 3 conversion cost waits for the sale. The ${num(finished)} unsold ${many} take none of it into the stock, and their ${num(finished)} × ${inr(c)} = ${inr(finished * c)} goes to cost of goods sold in June. So this figure is ${inr(B.cogs - A.cogs)} higher than in books 1. Nothing more was spent. The cost only shows earlier.`,
      },
      {
        text: [
          '**(d) Advice**',
          best === null
            ? `1. **Stay with the present books.** Even books 1 leave out ${inr(gaps[0])}, which is above the limit of ${inr(limit)}. This is the conversion cost of the units in process.`
            : `1. **Take books ${best + 1}, ${NAMES[best]}.** They leave out ${inr(gaps[best] as number)}, which is within the limit of ${inr(limit)}.${best < 2 ? ` Books ${best + 2} would be cheaper, but they leave out ${inr(gaps[best + 1] as number)}.` : ' They are also the cheapest of the three.'} The firm saves ${inr(now)} − ${pays(best)} = ${inr(now - (cost[best] as number))} a month.`,
          best === null
            ? `2. **What would change this:** fewer units in process, or less time in the works. If the ${num(wip)} units in process fell to ${num(Math.floor(limit / ((c * done) / 100)))}, books 1 would keep within the limit and save ${inr(now - cost[0])} a month.`
            : best === 0
              ? '2. **Watch the units in process.** Their conversion cost is not in these books. If they grow, the gap grows with them.'
              : best === 1
                ? '2. **Watch the finished goods.** If more of them wait for a buyer, their conversion cost is missing in the stock, and the month looks worse than it was.'
                : `2. **Watch all stock.** Nothing on hand is in these books, and the debt to suppliers for it is missing too. A stock for a season would make them useless.`,
          `3. **${best === null ? 'If the firm changes later, count' : 'Count'} the parts regularly.** Material is worked back from the units and the bill of materials. Scrap that nobody reports and an old parts list show only in a count.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Purchase ${inr(bought)} and spending ${inr(spent)} entered`),
      step(1, `Completion: finished goods ${inr(made * (m + c))}, credited to raw and in process ${inr(made * m)} and conversion cost ${inr(made * c)}`),
      step(0.5, `Sale at standard ${inr(sold * (m + c))}`),
      step(0.5, `${inr(left)} ${overUnder(A.under)}, and cost of goods sold ${inr(A.cogs)}`),
      step(1, `Books 2: cost of goods sold ${inr(B.cogs)}, stock ${inr(B.stock)}`),
      step(0.5, 'Books 3: the same cost of goods sold, and no stock'),
      step(0.5, `Reason: conversion cost of unsold units, ${inr(finished * c)}`),
      step(1, `Stock in full costing ${inr(full.total)}`),
      step(0.5, `Left out: ${inr(gaps[0])}, ${inr(gaps[1])} and ${inr(gaps[2])}`),
      step(0.5, best === null ? 'Advice: stay with the present books' : `Advice: books ${best + 1}, with the saving`),
      step(0.5, 'Two things to watch that fit the advice'),
    ],
    watch: [
      'Books 1 charge the units finished. Books 2 and 3 charge the units sold.',
      'Units in process have all their material, but only a part of their conversion cost.',
      'Compare each gap with the limit, and only then the cost of the books.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [m, l, o] = [0, 1, 2].map((r) => at(s, 0, r, 1)) as [number, number, number];
  const [bought, spent, made, sold, wip] = [0, 1, 2, 3, 4].map((r) => at(s, 1, r, 1)) as [number, number, number, number, number];
  const done = Number(/, (\d+)% through/.exec(s.prompt.tables?.[1]?.rows[4]?.[0] ?? '')?.[1]) / 100;
  const c = l + o;
  // All cost put in must be sold or in stock, so each figure comes from the other side of the books.
  const inside = bought + spent;
  const stockA = bought - made * m + (made - sold) * (m + c);
  const stockB = bought - sold * m;
  const full = bought - sold * m + ((made - sold) + wip * done) * c;
  const limit = grab(s, /no more than \*\*₹ ([\d,]+)\*\*/);
  const gaps = [full - stockA, full - stockB, full];
  const costs = [...s.prompt.text.matchAll(/for ₹ ([\d,]+) a month/g)].map((x) => Number((x[1] ?? '').replace(/,/g, '')));
  let best = 0;
  gaps.forEach((g, i) => { if (g <= limit && (best === 0 || (costs[i] as number) < (costs[best - 1] as number))) best = i + 1; });
  const said = /\*\*Take books (\d)/.exec(allText(s))?.[1];
  if ((best === 0) !== /\*\*Stay with the present books/.test(allText(s)) || (best > 0 && Number(said) !== best)) return false;
  return agrees(s, { left: Math.abs(spent - made * c), cogsA: inside - stockA, cogsB: inside - stockB, stockB, full, gapB: gaps[1] as number });
}

export const pointsUnit = unitsFor('K25')(1, 'Three sets of books for one month', 'Entries at each trigger point, cost of goods sold and stock in three sets of books, the stock they leave out, and advice', { build: patient(build, 400), verify });
