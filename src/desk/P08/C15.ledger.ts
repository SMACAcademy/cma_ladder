/** C15.d1 and C15.d2: control accounts with a trial balance, and journal entries in separate cost books. */
import { balanceOf, postLedger } from '@/engine/costing/costLedger';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { journal, ledgerAccount, posting, trialTable, type JournalEntry } from './C15.books';
import { agrees, clean, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C15');
export const COST = {
  gla: 'General Ledger Adjustment', stores: 'Stores Ledger Control', wip: 'Work-in-Progress Control', finished: 'Finished Goods Control',
  wages: 'Wages Control', overhead: 'Production Overhead Control', selling: 'Selling Overhead Control', sales: 'Cost of Sales', profit: 'Costing Profit and Loss',
} as const;
const C = COST;

// ---------------------------------------------------------------- d1: accounts and trial balance

const D = {
  stores: 'Opening balance: stores',
  wip: 'Opening balance: work in progress',
  finished: 'Opening balance: finished goods',
  bought: 'Material purchased',
  back: 'Material returned to suppliers',
  issued: 'Material issued to jobs',
  indirect: 'Material issued for factory upkeep',
  direct: 'Direct wages',
  factory: 'Indirect wages of the factory',
  expenses: 'Factory expenses',
  selling: 'Selling expenses',
  done: 'Cost of jobs completed',
  sold: 'Cost of finished goods sold',
  sales: 'Sales',
} as const;

function buildAccounts(rng: Rng): DeskSheet | null {
  const pct = rng.pick([80, 100, 120, 125, 150]);
  const v = {
    stores: rng.step(15_000, 45_000, 500), wip: rng.step(12_000, 36_000, 500), finished: rng.step(15_000, 48_000, 500),
    bought: rng.step(80_000, 1_40_000, 500), back: rng.step(1500, 6000, 500), issued: 0, indirect: rng.step(3000, 9000, 500),
    direct: rng.step(30_000, 60_000, 2000), factory: rng.step(8000, 20_000, 500), expenses: 0, selling: rng.step(8000, 24_000, 500),
    done: 0, sold: 0, sales: 0,
  };
  const absorbed = (v.direct * pct) / 100;
  const gap = 500 * rng.pick([-9, -7, -5, -4, 4, 5, 6, 8]);
  v.expenses = absorbed - gap - v.factory - v.indirect;
  v.issued = v.bought - rng.step(-6000, 14_000, 500);
  const closing = { wip: rng.step(10_000, 34_000, 500), finished: rng.step(12_000, 44_000, 500) };
  v.done = v.wip + v.issued + v.direct + absorbed - closing.wip;
  v.sold = v.finished + v.done - closing.finished;
  v.sales = Math.round(((v.sold + v.selling) * (1.12 + 0.14 * rng.next())) / 1000) * 1000;
  const closeStores = v.stores + v.bought - v.back - v.issued - v.indirect;
  const profit = v.sales - v.sold - v.selling + gap;
  if (closeStores < 5000 || v.expenses < 5000 || profit < 8000 || !clean(absorbed, v.done, v.sold)) return null;
  const opening = v.stores + v.wip + v.finished;
  const over = gap > 0;
  const word = over ? 'over-absorbed' : 'under-absorbed';
  const size = Math.abs(gap);

  const ledger = postLedger({ [C.stores]: v.stores, [C.wip]: v.wip, [C.finished]: v.finished, [C.gla]: -opening }, [
    posting(C.stores, C.gla, v.bought),
    posting(C.gla, C.stores, v.back),
    posting(C.wip, C.stores, v.issued),
    posting(C.overhead, C.stores, v.indirect),
    posting(C.wages, C.gla, v.direct + v.factory),
    posting(C.wip, C.wages, v.direct),
    posting(C.overhead, C.wages, v.factory),
    posting(C.overhead, C.gla, v.expenses),
    posting(C.wip, C.overhead, absorbed),
    posting(C.finished, C.wip, v.done),
    posting(C.sales, C.finished, v.sold),
    posting(C.selling, C.gla, v.selling),
    posting(C.sales, C.selling, v.selling),
    posting(C.gla, C.profit, v.sales),
    posting(C.profit, C.sales, v.sold + v.selling),
    over ? posting(C.overhead, C.profit, size) : posting(C.profit, C.overhead, size),
    posting(C.profit, C.gla, profit),
  ]);
  const closeGla = -balanceOf(ledger, C.gla);
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'stores', label: `Closing balance of ${C.stores}`, unit: 'rupees', value: closeStores, tolerance: 0, look: 'Opening balance and purchases, less returns to suppliers and both kinds of issue.' },
    { id: 'gap', label: `Production overheads ${word}`, unit: 'rupees', value: size, tolerance: 0, look: 'Debit side: indirect material, indirect wages and factory expenses. Credit side: overheads absorbed, a percentage of direct wages.' },
    { id: 'wip', label: `Closing balance of ${C.wip}`, unit: 'rupees', value: closing.wip, tolerance: 0, look: 'Opening balance, material, direct wages and overheads **absorbed**, less the jobs completed.' },
    { id: 'profit', label: 'Costing profit of the month', unit: 'rupees', value: profit, tolerance: 0, look: `Sales less cost of sales with selling expenses. Overheads ${word} ${over ? 'are added' : 'are deducted'}.`, fromOwn: (o) => v.sales - v.sold - v.selling + (over ? 1 : -1) * (o.gap ?? 0) },
    { id: 'gla', label: `Closing balance of ${C.gla}`, unit: 'rupees', value: closeGla, tolerance: 0, look: 'Credit side: opening balance, purchases, wages, expenses and the profit. Debit side: returns to suppliers and sales.', fromOwn: (o) => opening + v.bought + v.direct + v.factory + v.expenses + v.selling - v.back - v.sales + (o.profit ?? 0) },
  ];

  return {
    prompt: {
      text: `${firm} keeps its cost books apart from its financial books. The figures for ${month} are given below. Prepare in the cost ledger:\n(a) the Production Overhead Control Account,\n(b) the Work-in-Progress Control Account,\n(c) the Costing Profit and Loss Account,\n(d) the General Ledger Adjustment Account, and\n(e) a trial balance at the end of the month.`,
      tables: [{ head: ['Particulars', '₹'], rows: (Object.keys(D) as (keyof typeof D)[]).map((k) => [D[k], num(v[k])]) }],
    },
    conventions: [
      `Production overheads are absorbed at ${pct}% of direct wages. What is under- or over-absorbed goes to the Costing Profit and Loss Account at the end of the month.`,
      'Selling expenses are charged in full to the goods sold in the month.',
      'The opening balance of the General Ledger Adjustment Account equals the three opening stocks. Wages are paid within the month.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Overheads absorbed: ${inr(v.direct)} × ${pct}% = ${inr(absorbed)}.`,
          `2. Overheads incurred: ${inr(v.indirect)} + ${inr(v.factory)} + ${inr(v.expenses)} = ${inr(absorbed - gap)}. ${over ? 'Over' : 'Under'}-absorbed: ${inr(size)}.`,
          `3. Stores: ${num(v.stores)} + ${num(v.bought)} − ${num(v.back)} − ${num(v.issued)} − ${num(v.indirect)} = ${inr(closeStores)}.`,
          `4. Finished goods: ${num(v.finished)} + ${num(v.done)} − ${num(v.sold)} = ${inr(closing.finished)}.`,
          `5. Cost of sales: ${num(v.sold)} + ${num(v.selling)} = ${inr(v.sold + v.selling)}.`,
          `6. Opening balance of General Ledger Adjustment: ${num(v.stores)} + ${num(v.wip)} + ${num(v.finished)} = ${inr(opening)}.`,
        ].join('\n'),
      },
      { text: '**(a)**', tables: [ledgerAccount(ledger, C.overhead)] },
      { text: '**(b)**', tables: [ledgerAccount(ledger, C.wip)] },
      { text: '**(c)**', tables: [ledgerAccount(ledger, C.profit)] },
      { text: '**(d)**', tables: [ledgerAccount(ledger, C.gla)] },
      { text: '**(e)**', tables: [trialTable(ledger, `Trial balance at the end of ${month}`)] },
    ],
    guide: [
      step(1, `Overhead account: three debits, and the credit for overheads absorbed, ${inr(absorbed)}`),
      step(0.5, `Overhead account closed with ${inr(size)} ${word}, to the Costing Profit and Loss Account`),
      step(1, 'Work in progress: debits for opening balance, material, direct wages and overheads absorbed'),
      step(0.5, `Work in progress: jobs completed credited, balance ${inr(closing.wip)}`),
      step(1, `Profit account: sales credited, and cost of sales of ${inr(v.sold + v.selling)} debited`),
      step(0.5, `Profit of ${inr(profit)}, transferred to the General Ledger Adjustment Account`),
      step(1, 'General Ledger Adjustment: purchases, wages, expenses and profit credited; sales and returns debited'),
      step(0.5, `General Ledger Adjustment: closing credit balance ${inr(closeGla)}`),
      step(1, `Trial balance with the three stocks on the debit side, agreeing at ${inr(closeGla)}`),
    ],
    watch: [
      'Debit work in progress with the overheads absorbed, not with those incurred.',
      'Issues of material and completed jobs never touch the General Ledger Adjustment Account.',
      'If the trial balance does not agree, look first for an entry with only one side.',
    ],
  };
}

function verifyAccounts(s: DeskSheet): boolean {
  const f = (k: keyof typeof D) => figure(s, D[k]);
  const pct = Number(/at (\d+)% of direct wages/.exec(s.conventions[0] ?? '')?.[1]);
  const absorbed = (f('direct') * pct) / 100;
  const gap = absorbed - (f('indirect') + f('factory') + f('expenses'));
  const [stores, wip] = [f('stores') + f('bought') - f('back') - f('issued') - f('indirect'), f('wip') + f('issued') + f('direct') + absorbed - f('done')];
  const profit = f('sales') + gap - f('sold') - f('selling');
  // The adjustment account must equal the three closing stocks.
  return agrees(s, { stores, gap: Math.abs(gap), wip, profit, gla: stores + wip + f('finished') + f('done') - f('sold') });
}

export const accountsUnit = unitOf(1, 'Control accounts and a trial balance', 'Four accounts of the cost ledger and a trial balance', { build: buildAccounts, verify: verifyAccounts });

// ---------------------------------------------------------------- d2: journal entries

const J = {
  store: 'Material bought on credit for the store',
  special: 'Material bought for cash and sent straight to Job 18',
  gross: 'Gross wages of the month',
  employer: 'Employer’s share of provident fund and insurance',
  direct: 'Wages analysed: direct',
  factory: 'Wages analysed: indirect, factory',
  office: 'Wages analysed: office',
  idle: 'Wages analysed: idle time caused by a power failure',
  hours: 'Direct labour hours worked',
  rate: 'Overhead rate for a direct labour hour',
  short: 'Shortage found when the stores were counted',
  normal: 'Part of the shortage that is normal',
} as const;

function buildJournal(rng: Rng): DeskSheet | null {
  const v = {
    store: rng.step(60_000, 1_40_000, 500), special: rng.step(6000, 18_000, 500),
    gross: 0, employer: rng.step(4000, 12_000, 500),
    direct: rng.step(50_000, 90_000, 500), factory: rng.step(12_000, 26_000, 500), office: rng.step(9000, 22_000, 500), idle: rng.step(1500, 6000, 500),
    hours: rng.step(800, 1600, 50), rate: rng.step(25, 60, 5),
    short: 0, normal: rng.step(400, 1500, 100),
  };
  const wages = v.direct + v.factory + v.office + v.idle;
  v.gross = wages - v.employer;
  v.short = v.normal + rng.step(1200, 5000, 100);
  const absorbed = v.hours * v.rate;
  const abnormal = v.short - v.normal;
  const wip = v.special + v.direct + absorbed;
  const loss = v.idle + abnormal;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'wages', label: `Total debited to ${C.wages}`, unit: 'rupees', value: wages, tolerance: 0, look: 'Gross wages and the employer’s share.' },
    { id: 'absorbed', label: 'Overheads absorbed by jobs', unit: 'rupees', value: absorbed, tolerance: 0, look: 'Direct labour hours × rate.' },
    { id: 'wip', label: `Total debited to ${C.wip}`, unit: 'rupees', value: wip, tolerance: 0, look: 'Material sent straight to the job, direct wages and overheads absorbed.', fromOwn: (o) => v.special + v.direct + (o.absorbed ?? 0) },
    { id: 'abnormal', label: 'Abnormal shortage of stores', unit: 'rupees', value: abnormal, tolerance: 0, look: 'The whole shortage less its normal part.' },
    { id: 'loss', label: `Total debited to ${C.profit}`, unit: 'rupees', value: loss, tolerance: 0, look: 'Two abnormal items: idle time from the power failure and the abnormal shortage.', fromOwn: (o) => v.idle + (o.abnormal ?? 0) },
  ];

  const entries: JournalEntry[] = [
    { dr: [[C.stores, v.store]], cr: [[C.gla, v.store]], why: 'material taken into the store' },
    { dr: [[C.wip, v.special]], cr: [[C.gla, v.special]], why: 'material bought for Job 18' },
    { dr: [[C.wages, wages]], cr: [[C.gla, wages]], why: 'wages and employer’s share' },
    { dr: [[C.wip, v.direct], [C.overhead, v.factory], ['Administrative Overhead Control', v.office], [C.profit, v.idle]], cr: [[C.wages, wages]], why: 'wages analysed; abnormal idle time is a loss' },
    { dr: [[C.wip, absorbed]], cr: [[C.overhead, absorbed]], why: 'overheads absorbed by jobs' },
    { dr: [[C.overhead, v.normal], [C.profit, abnormal]], cr: [[C.stores, v.short]], why: 'shortage of stores, normal and abnormal' },
  ];

  return {
    prompt: {
      text: `${firm} keeps separate cost books. The following are for ${month}.\n\n(a) Pass the journal entries in the cost books. (6 marks)\n(b) Find the total debited to the Work-in-Progress Control Account and to the Costing Profit and Loss Account by these entries. (1 mark)`,
      tables: [{ head: ['Particulars', 'Details'], rows: (Object.keys(J) as (keyof typeof J)[]).map((k) => [J[k], k === 'hours' ? num(v[k]) : inr(v[k])]) }],
    },
    conventions: [
      'The power failure was abnormal.',
      'The employer’s share is treated as wages. The wages analysed include it.',
      'One Production Overhead Control Account is kept for all the overheads of the factory.',
    ],
    checkpoints,
    answer: [
      { text: `**(a) Journal of the cost books, ${month}**`, tables: [journal('Journal entries', entries)] },
      {
        text: [
          '**Working notes**',
          `1. Wages: ${inr(v.gross)} + ${inr(v.employer)} = ${inr(wages)}.`,
          `2. Overheads absorbed: ${num(v.hours)} hours × ${inr(v.rate)} = ${inr(absorbed)}.`,
          `3. Abnormal shortage: ${inr(v.short)} − ${inr(v.normal)} = ${inr(abnormal)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Totals**',
          `Work-in-Progress Control: ${inr(v.special)} + ${inr(v.direct)} + ${inr(absorbed)} = **${inr(wip)}**.`,
          `Costing Profit and Loss: ${inr(v.idle)} + ${inr(abnormal)} = **${inr(loss)}**.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Purchase for the store, ${inr(v.store)}: stores debited, General Ledger Adjustment credited`),
      step(1, 'Purchase for Job 18 debited to work in progress, not to stores'),
      step(1, `Wages Control debited with ${inr(wages)}, the employer’s share included`),
      step(1, 'Wages analysed over work in progress, factory and office overheads'),
      step(0.5, 'Abnormal idle time debited to the Costing Profit and Loss Account'),
      step(0.5, `Overheads absorbed of ${inr(absorbed)}, credited to Production Overhead Control`),
      step(1, `Shortage split: ${inr(v.normal)} to overheads and ${inr(abnormal)} to the Costing Profit and Loss Account`),
      step(0.5, `Part (b): ${inr(wip)} for work in progress`),
      step(0.5, `Part (b): ${inr(loss)} for the Costing Profit and Loss Account`),
    ],
    watch: [
      'Do not write Cash, Bank or Creditors in a cost journal. Their place is taken by the General Ledger Adjustment Account.',
      'Check that debits and credits agree in each entry before you go on.',
      'Give each entry a short explanation in brackets.',
    ],
  };
}

function verifyJournal(s: DeskSheet): boolean {
  const f = (k: keyof typeof J) => figure(s, J[k]);
  const table = s.answer[0]?.tables?.[0];
  const col = (i: number, name: RegExp) => (table?.rows ?? []).filter((r) => name.test(r[0] ?? '')).reduce((a, r) => a + Number((r[i] ?? '').replace(/,/g, '') || 0), 0);
  // The journal itself must add up, and give the totals asked for.
  if (col(1, /./) !== col(2, /./) || col(1, /Wages Control/) !== col(2, /Wages Control/)) return false;
  return (
    f('gross') + f('employer') === f('direct') + f('factory') + f('office') + f('idle') &&
    col(1, /Work-in-Progress/) === f('special') + f('direct') + f('hours') * f('rate') &&
    agrees(s, { wages: f('gross') + f('employer'), absorbed: f('hours') * f('rate'), wip: col(1, /Work-in-Progress/), abnormal: f('short') - f('normal'), loss: col(1, /Costing Profit and Loss/) })
  );
}

export const journalUnit = unitOf(2, 'Journal entries in separate cost books', 'Six journal entries, with two totals', { build: buildJournal, verify: verifyJournal });
