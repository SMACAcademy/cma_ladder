/** F23.d1 and F23.d2: estimates of working capital, from unit costs on a cash cost basis, and from the totals of a year. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, months, monthsAt, num, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const unitOf = unitsFor('F23');

// ---------------------------------------------------------------- d1: from unit costs

function buildUnits(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const each = rng.step(1000, 4000, 200);
  const [material, wages, cashOverhead, dep, selling, profit] = [rng.step(80, 200, 10), rng.step(40, 100, 10), rng.step(30, 80, 10), rng.step(10, 30, 5), rng.step(10, 30, 5), rng.step(30, 80, 10)];
  const [r, w, f, d, c, l, o] = [rng.pick([1, 1.5, 2, 3]), rng.pick([0.5, 1, 1.5]), rng.pick([0.5, 1, 1.5]), rng.pick([1.5, 2, 3]), rng.pick([1, 1.5, 2]), 0.5, rng.pick([0.5, 1])];
  const credit = rng.pick([60, 70, 75, 80]);
  const cash = 10_000 * rng.int(5, 20);
  const pct = rng.pick([5, 10, 15]);
  const conv = wages + cashOverhead;
  const made = material + conv;
  const sold = made + selling;
  const raw = each * r * material;
  const progress = each * w * (material + conv / 2);
  const finished = each * f * made;
  const debtors = (each * credit * d * sold) / 100;
  const creditors = each * c * material;
  const [wageDue, overDue] = [each * l * wages, each * o * cashOverhead];
  const assets = raw + progress + finished + debtors + cash;
  const owed = creditors + wageDue + overDue;
  const net = assets - owed;
  const total = (net * (100 + pct)) / 100;
  if (!clean(raw, progress, finished, debtors, creditors, wageDue, overDue, total) || new Set([raw, progress, finished, debtors, owed]).size < 5) return null;

  return {
    prompt: {
      text: `${firm} plans to make and sell ${num(each * 12)} units next year. ${100 - credit}% of the units will be sold for cash. It wants to keep ${inr(cash)} in cash and to add ${pct}% to its net working capital for contingencies. Prepare a statement of the working capital it needs, on a cash cost basis.`,
      tables: [
        {
          head: ['Cost and price of a unit', 'Amount'],
          rows: [['Raw material', inr(material)], ['Direct wages', inr(wages)], ['Overheads, including depreciation', inr(cashOverhead + dep)], ['Depreciation in the overheads', inr(dep)], ['Selling expenses', inr(selling)], ['Profit', inr(profit)], ['Selling price', inr(sold + dep + profit)]],
        },
        {
          head: ['Period', 'Time'],
          rows: [['Raw material in store', months(r)], ['In production', months(w)], ['Finished goods in store', months(f)], ['Credit to customers', months(d)], ['Credit from suppliers', months(c)], ['Lag in payment of wages', months(l)], ['Lag in payment of overheads', months(o)]],
        },
      ],
    },
    conventions: ['All material is put in at the start of production. Wages and overheads build up evenly.', 'Production and sales are even through the 12 months. Purchases equal the material used.', 'Selling expenses are paid in cash when goods are sold. Debtors are taken at the cash cost of sales.'],
    checkpoints: [
      rupeeCheck('progress', 'Work in progress', progress, 'Material in full, and half of the wages and cash overheads.'),
      rupeeCheck('debtors', 'Debtors', debtors, 'Credit sales only, at the cash cost with selling expenses.'),
      rupeeCheck('assets', 'Total current assets', assets, 'Raw material, work in progress, finished goods, debtors and cash.', (x) => raw + (x.progress ?? 0) + finished + (x.debtors ?? 0) + cash),
      rupeeCheck('owed', 'Total current liabilities', owed, 'Creditors, wages and cash overheads outstanding. Depreciation is owed to nobody.'),
      rupeeCheck('total', 'Working capital needed, with the margin', total, 'Net working capital first, and then the percentage on it.', (x) => (((x.assets ?? 0) - (x.owed ?? 0)) * (100 + pct)) / 100),
    ],
    answer: [
      { text: `**Working notes**\n1. Output a month: ${num(each * 12)} ÷ 12 = ${num(each)} units.\n2. Overheads paid in cash: ${inr(cashOverhead + dep)} − ${inr(dep)} = ${inr(cashOverhead)} a unit.\n3. Cash cost of a finished unit: ${inr(material)} + ${inr(wages)} + ${inr(cashOverhead)} = ${inr(made)}. With selling expenses: ${inr(sold)}.\n4. Cost of a unit in progress: ${inr(material)} + 50% of (${inr(wages)} + ${inr(cashOverhead)}) = ${inr(material + conv / 2)}.` },
      {
        text: '',
        tables: [
          statement(`Working capital needed by ${firm}, cash cost basis`, ['₹', '₹'], [
            ['**Current assets**', '', ''],
            [`Raw material: ${num(each)} × ${r} × ${inr(material)}`, raw, ''],
            [`Work in progress: ${num(each)} × ${w} × ${inr(material + conv / 2)}`, progress, ''],
            [`Finished goods: ${num(each)} × ${f} × ${inr(made)}`, finished, ''],
            [`Debtors: ${num(each)} × ${credit}% × ${d} × ${inr(sold)}`, debtors, ''],
            ['Cash', cash, ''],
            ['**Total (A)**', '', assets],
            ['**Current liabilities**', '', ''],
            [`Creditors: ${num(each)} × ${c} × ${inr(material)}`, creditors, ''],
            [`Wages: ${num(each)} × ${l} × ${inr(wages)}`, wageDue, ''],
            [`Overheads: ${num(each)} × ${o} × ${inr(cashOverhead)}`, overDue, ''],
            ['**Total (B)**', '', owed],
            ['**Net working capital (A − B)**', '', net],
            [`Margin, ${pct}% of ${inr(net)}`, '', total - net],
            ['**Working capital needed**', '', total],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Depreciation taken out of overheads, and a cash cost of ${inr(made)} a finished unit`),
      step(1, `Raw material of ${inr(raw)} and finished goods of ${inr(finished)}, without selling expenses`),
      step(1, `Work in progress of ${inr(progress)}, with half of the wages and overheads`),
      step(1, `Debtors of ${inr(debtors)}: credit sales only, with selling expenses in the cost`),
      step(1, `Creditors, and wages outstanding of ${inr(wageDue)}`),
      step(1, `Overheads outstanding of ${inr(overDue)}, without depreciation, and liabilities of ${inr(owed)}`),
      step(1, `Cash included, and the margin added to the net figure: ${inr(total)}`),
    ],
    watch: [
      'Depreciation leaves the estimate everywhere: work in progress, finished goods, debtors and outstanding overheads.',
      'Selling expenses belong to debtors, and not to finished goods.',
      'The cash sales leave no debtors. Read the percentage: it may be given for cash or for credit.',
    ],
  };
}

function verifyUnits(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const t = (l: string) => monthsAt(s, l);
  const m = grab(s, /sell ([\d,]+) units/) / 12;
  const [a, w, o, x] = [f('Raw material'), f('Direct wages'), f('Overheads, including depreciation') - f('Depreciation in the overheads'), f('Selling expenses')];
  const debtors = m * t('Credit to customers') * (a + w + o + x) * (1 - grab(s, /(\d+)% of the units will be sold for cash/) / 100);
  const progress = m * t('In production') * (a + w / 2 + o / 2);
  const assets = m * a * t('Raw material in store') + progress + m * (a + w + o) * t('Finished goods in store') + debtors + grab(s, /keep ₹ ([\d,]+) in cash/);
  const owed = m * (a * t('Credit from suppliers') + w * t('Lag in payment of wages') + o * t('Lag in payment of overheads'));
  return agrees(s, { progress, debtors, assets, owed, total: (assets - owed) * (1 + grab(s, /add (\d+)%/) / 100) });
}

// ---------------------------------------------------------------- d2: from the totals of a year

function buildTotals(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const k = (a: number, b: number, unit = 12_000) => unit * rng.int(a, b);
  const [material, wages, works, admin] = [k(60, 160), k(30, 90), k(30, 90), k(8, 25)];
  const promo = k(4, 12);
  const cost = material + wages + works + admin;
  const gp = rng.pick([20, 25]);
  const less = rng.pick([10, 5]);
  const share = rng.pick([20, 25, 30, 40]);
  const atHome = (cost * 100) / (100 - gp);
  const exportAtHome = (atHome * share) / 100;
  const [home, exports] = [atHome - exportAtHome, (exportAtHome * (100 - less)) / 100];
  const [h, e] = rng.pick([[1, 3], [1, 2], [2, 3]] as const);
  const [r, f, c] = [rng.pick([1, 2]), rng.pick([0.5, 1, 1.5]), rng.pick([1, 1.5, 2])];
  const cash = 10_000 * rng.int(5, 20);
  const pct = rng.pick([10, 20]);
  const costHome = cost * (1 - share / 100);
  const costExport = (cost * share) / 100;
  const raw = (material * r) / 12;
  const finished = (cost * f) / 12;
  const debtors = (costHome * h + costExport * e) / 12;
  const prepaid = promo / 4;
  const creditors = (material * c) / 12;
  const [wageDue, workDue, adminDue] = [wages / 24, works / 12, admin / 12];
  const assets = raw + finished + debtors + prepaid + cash;
  const owed = creditors + wageDue + workDue + adminDue;
  const net = assets - owed;
  const total = (net * 100) / (100 - pct);
  const tax = 10_000 * rng.int(20, 60);
  if (!clean(home, exports, costHome, costExport, raw, finished, debtors, creditors, total, net) || net < 0.3 * assets) return null;

  return {
    prompt: {
      text: `${firm} sells the same product at home and abroad. It earns a gross profit of ${gp}% of sales at home. The export price is ${less}% below the home price. Depreciation is not part of any cost given.\n\nThe company keeps ${months(r)}’ use of raw material and ${months(f)}’ output of finished goods in store, and ${inr(cash)} in cash. It wants a safety margin equal to ${pct}% of its total working capital, margin included. Ignore work in progress.\n\n(a) Work out the cost of the goods sold at home and abroad.\n(b) Prepare a statement of the working capital needed.`.replace(/months’ (use|output)/g, 'months’ $1').replace(/month’ (use|output)/g, 'month’s $1'),
      tables: [
        {
          head: ['Budget for the year', 'Amount', 'Terms'],
          rows: [
            ['Home sales', inr(home), `Credit of ${months(h)}`],
            ['Export sales', inr(exports), `Credit of ${months(e)}`],
            ['Material used', inr(material), `Suppliers wait ${months(c)}`],
            ['Wages', inr(wages), 'Paid half a month in arrears'],
            ['Works expenses', inr(works), 'Paid 1 month in arrears'],
            ['Administration', inr(admin), 'Paid 1 month in arrears'],
            ['Sales promotion', inr(promo), 'Paid each quarter in advance'],
            ['Income tax', inr(tax), 'Paid in four instalments'],
          ],
        },
      ],
    },
    conventions: ['Take the cost of goods as material, wages, works expenses and administration. Stocks do not change in the year.', 'Debtors are taken at the cost of the goods sold, without sales promotion.', 'Take a full quarter’s payment as the prepaid sales promotion. Work and sales are even through the 12 months.'],
    checkpoints: [
      rupeeCheck('export', 'Cost of the goods exported', costExport, `Bring the exports up to the home price first, and then take ${100 - gp}% of them.`),
      rupeeCheck('debtors', 'Debtors, home and export together', debtors, 'Cost of each kind of sale, for its own credit period.', (x) => ((cost - (x.export ?? 0)) * h + (x.export ?? 0) * e) / 12),
      rupeeCheck('assets', 'Total current assets', assets, 'Two stocks, debtors, a prepaid expense and cash.', (x) => assets - debtors + (x.debtors ?? 0)),
      rupeeCheck('owed', 'Total current liabilities', owed, 'Suppliers, and three costs paid in arrears.'),
      rupeeCheck('total', 'Working capital needed, with the margin', total, `The net figure is ${100 - pct}% of the total.`, (x) => (((x.assets ?? 0) - (x.owed ?? 0)) * 100) / (100 - pct)),
    ],
    answer: [
      { text: `**(a) Cost of the goods sold**\nExports at the home price: ${inr(exports)} ÷ ${100 - less}% = ${inr(exportAtHome)}.\nCost of the goods exported: ${100 - gp}% of ${inr(exportAtHome)} = ${inr(costExport)}.\nCost of the goods sold at home: ${100 - gp}% of ${inr(home)} = ${inr(costHome)}.\nCheck: together ${inr(cost)}, which is ${inr(material)} + ${inr(wages)} + ${inr(works)} + ${inr(admin)}.` },
      {
        text: '**(b) Statement of working capital**',
        tables: [
          statement(`Working capital needed by ${firm}`, ['₹', '₹'], [
            ['**Current assets**', '', ''],
            [`Raw material: ${inr(material)} × ${r} ÷ 12`, raw, ''],
            [`Finished goods: ${inr(cost)} × ${f} ÷ 12`, finished, ''],
            [`Debtors at home: ${inr(costHome)} × ${h} ÷ 12`, (costHome * h) / 12, ''],
            [`Debtors abroad: ${inr(costExport)} × ${e} ÷ 12`, (costExport * e) / 12, ''],
            [`Prepaid sales promotion: ${inr(promo)} ÷ 4`, prepaid, ''],
            ['Cash', cash, ''],
            ['**Total (A)**', '', assets],
            ['**Current liabilities**', '', ''],
            [`Creditors: ${inr(material)} × ${c} ÷ 12`, creditors, ''],
            [`Wages: ${inr(wages)} ÷ 24`, wageDue, ''],
            [`Works expenses: ${inr(works)} ÷ 12`, workDue, ''],
            [`Administration: ${inr(admin)} ÷ 12`, adminDue, ''],
            ['**Total (B)**', '', owed],
            ['**Net working capital (A − B)**', '', net],
            [`Safety margin: ${inr(net)} × ${pct} ÷ ${100 - pct}`, '', total - net],
            ['**Working capital needed**', '', total],
          ]),
        ],
      },
      { text: `Debtors in all: ${inr(debtors)}. Income tax is left out, as it is paid out of profit and is not a cost of the goods.` },
    ],
    guide: [
      step(1, `Exports brought up to the home price, and their cost of ${inr(costExport)}`),
      step(1, `Debtors of ${inr(debtors)}, each part for its own credit period`),
      step(1, `Raw material of ${inr(raw)} and finished goods of ${inr(finished)}`),
      step(1, `Sales promotion treated as prepaid, ${inr(prepaid)}, and cash added`),
      step(1, `Creditors of ${inr(creditors)}, worked on material`),
      step(1, `Wages, works expenses and administration outstanding, each for its own time`),
      step(1, `Margin taken as a share of the total: ${inr(total - net)}, and income tax left out`),
    ],
    watch: [
      `Do not take ${gp}% off the export sales. They are sold cheaper, so they earn a lower rate of profit.`,
      `The margin is ${pct}% of the **total**. Adding ${pct}% to the net figure gives too little.`,
      'A payment in advance is a current asset, and a payment in arrears a current liability.',
    ],
  };
}

function verifyTotals(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const t = (l: string) => monthsAt(s, l, 2);
  const [gp, less, pct] = [grab(s, /profit of (\d+)%/), grab(s, /price is (\d+)% below/), grab(s, /equal to (\d+)%/)];
  const store = (re: RegExp) => { const x = re.exec(s.prompt.text)?.[1] ?? ''; return /half/.test(x) ? 0.5 : /½/.test(x) ? 1.5 : Number(x[0]); };
  const cost = f('Material used') + f('Wages') + f('Works expenses') + f('Administration');
  const home = f('Home sales') * (1 - gp / 100);
  const exported = cost - home;
  if (Math.abs((f('Export sales') * (100 - gp)) / (100 - less) - exported) > 1e-6) return false;
  const debtors = (home / 12) * t('Home sales') + (exported / 12) * t('Export sales');
  const assets = (f('Material used') / 12) * store(/keeps (.+?) months?’s? use/) + (cost / 12) * store(/use of raw material and (.+?) months?’s? output/) + debtors + f('Sales promotion') / 4 + grab(s, /and ₹ ([\d,]+) in cash/);
  const owed = (f('Material used') / 12) * t('Material used') + f('Wages') / 24 + (f('Works expenses') + f('Administration')) / 12;
  return agrees(s, { export: exported, debtors, assets, owed, total: (assets - owed) / (1 - pct / 100) });
}

export const fromUnits = unitOf(1, 'Working capital from unit costs, on a cash cost basis', 'A full statement with work in progress, credit sales, outstanding costs and a margin', { build: buildUnits, verify: verifyUnits });
export const fromTotals = unitOf(2, 'Working capital from the year’s totals, with exports', 'Cost of home and export sales, and a statement with a safety margin on the total', { build: buildTotals, verify: verifyTotals });
