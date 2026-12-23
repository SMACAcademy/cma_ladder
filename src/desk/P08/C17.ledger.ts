/** C17.d1 and C17.d2: integrated ledger accounts with a trial balance, and journal entries with accruals. */
import { balanceOf, postLedger, trialBalance } from '@/engine/costing/costLedger';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { journal, ledgerAccount, posting, trialTable, type JournalEntry } from './C15.books';
import { agrees, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C17');
const C = {
  machines: 'Machinery', stores: 'Stores Ledger Control', wip: 'Work-in-Progress Control', finished: 'Finished Goods Control', debtors: 'Debtors', bank: 'Bank',
  provision: 'Provision for Depreciation', creditors: 'Creditors', capital: 'Capital',
  wages: 'Wages Control', overhead: 'Production Overhead Control', cost: 'Cost of Sales', sales: 'Sales', profit: 'Profit and Loss',
} as const;

// ---------------------------------------------------------------- d1: accounts and trial balance

const O = { machines: 'Machinery', stores: 'Stores', wip: 'Work in progress', finished: 'Finished goods', debtors: 'Debtors', bank: 'Bank', provision: 'Provision for depreciation', creditors: 'Creditors', capital: 'Capital' } as const;
const D = {
  bought: 'Material bought on credit',
  issued: 'Material issued to jobs',
  oil: 'Material issued for factory upkeep',
  direct: 'Direct wages paid',
  indirect: 'Indirect factory wages paid',
  expenses: 'Factory expenses paid',
  dep: 'Depreciation of machinery',
  done: 'Cost of jobs completed',
  sold: 'Cost of finished goods sold',
  sales: 'Sales on credit',
  got: 'Received from debtors',
  paid: 'Paid to creditors',
} as const;

function buildLedger(rng: Rng): DeskSheet | null {
  const s5 = (a: number, b: number) => rng.step(a, b, 500);
  const o = { machines: rng.step(1_20_000, 2_40_000, 5000), stores: s5(14_000, 36_000), wip: s5(10_000, 30_000), finished: s5(14_000, 40_000), debtors: s5(24_000, 60_000), bank: s5(24_000, 60_000), provision: s5(12_000, 40_000), creditors: s5(16_000, 44_000), capital: 0 };
  o.capital = o.machines + o.stores + o.wip + o.finished + o.debtors + o.bank - o.provision - o.creditors;
  const pct = rng.pick([75, 80, 100, 120, 125]);
  const v = { bought: s5(70_000, 1_20_000), issued: 0, oil: s5(2000, 7000), direct: rng.step(30_000, 56_000, 2000), indirect: s5(7000, 16_000), expenses: 0, dep: s5(2000, 6000), done: 0, sold: 0, sales: 0, got: 0, paid: 0 };
  const absorbed = (v.direct * pct) / 100;
  const gap = 500 * rng.pick([-8, -6, -5, -3, 3, 5, 6, 8]);
  v.expenses = absorbed - gap - v.oil - v.indirect - v.dep;
  v.issued = v.bought - s5(-5000, 12_000);
  const [closeWip, closeFinished] = [s5(9000, 32_000), s5(12_000, 42_000)];
  v.done = o.wip + v.issued + v.direct + absorbed - closeWip;
  v.sold = o.finished + v.done - closeFinished;
  v.sales = Math.round((v.sold * (1.12 + 0.16 * rng.next())) / 1000) * 1000;
  v.got = v.sales - s5(-10_000, 24_000);
  v.paid = v.bought - s5(-8000, 14_000);
  const over = gap > 0;
  const size = Math.abs(gap);
  const word = over ? 'over-absorbed' : 'under-absorbed';
  const profit = v.sales - v.sold + gap;
  if (v.expenses < 4000 || profit < 6000 || o.stores + v.bought - v.issued - v.oil < 4000 || o.debtors + v.sales - v.got < 5000) return null;

  const ledger = postLedger(
    { [C.machines]: o.machines, [C.stores]: o.stores, [C.wip]: o.wip, [C.finished]: o.finished, [C.debtors]: o.debtors, [C.bank]: o.bank, [C.provision]: -o.provision, [C.creditors]: -o.creditors, [C.capital]: -o.capital },
    [
      posting(C.stores, C.creditors, v.bought),
      posting(C.wip, C.stores, v.issued),
      posting(C.overhead, C.stores, v.oil),
      posting(C.wages, C.bank, v.direct + v.indirect),
      posting(C.wip, C.wages, v.direct),
      posting(C.overhead, C.wages, v.indirect),
      posting(C.overhead, C.bank, v.expenses),
      posting(C.overhead, C.provision, v.dep),
      posting(C.wip, C.overhead, absorbed),
      posting(C.finished, C.wip, v.done),
      posting(C.cost, C.finished, v.sold),
      posting(C.debtors, C.sales, v.sales),
      posting(C.bank, C.debtors, v.got),
      posting(C.creditors, C.bank, v.paid),
      posting(C.sales, C.profit, v.sales),
      posting(C.profit, C.cost, v.sold),
      over ? posting(C.overhead, C.profit, size) : posting(C.profit, C.overhead, size),
    ],
  );
  const [bank, creditors] = [balanceOf(ledger, C.bank), -balanceOf(ledger, C.creditors)];
  const total = trialBalance(ledger).debit;
  if (bank < 5000 || creditors < 5000) return null;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'gap', label: `Production overheads ${word}`, unit: 'rupees', value: size, tolerance: 0, look: 'Incurred: upkeep material, indirect wages, factory expenses and depreciation. Absorbed: a percentage of direct wages.' },
    { id: 'wip', label: 'Closing balance of work in progress', unit: 'rupees', value: closeWip, tolerance: 0, look: 'Opening balance, material, direct wages and overheads absorbed, less jobs completed.' },
    { id: 'creditors', label: 'Closing balance of creditors', unit: 'rupees', value: creditors, tolerance: 0, look: 'Opening balance and purchases, less payments.' },
    { id: 'bank', label: 'Closing balance of the bank account', unit: 'rupees', value: bank, tolerance: 0, look: 'Depreciation and issues of material move no money.' },
    { id: 'profit', label: 'Profit of the month', unit: 'rupees', value: profit, tolerance: 0, look: `Sales less cost of sales. Overheads ${word} ${over ? 'are added' : 'are deducted'}.`, fromOwn: (own) => v.sales - v.sold + (over ? 1 : -1) * (own.gap ?? 0) },
    { id: 'total', label: 'Total of the trial balance', unit: 'rupees', value: total, tolerance: 0, look: 'Credit side: provision for depreciation, creditors, capital and the profit.', fromOwn: (own) => o.provision + v.dep + o.capital + (own.creditors ?? 0) + (own.profit ?? 0) },
  ];

  return {
    prompt: {
      text: `${firm} keeps integrated accounts. From the balances at the start of ${month} and the transactions of the month prepare:\n(a) the Production Overhead Control Account,\n(b) the Work-in-Progress Control Account,\n(c) the Creditors Account and the Bank Account,\n(d) the Profit and Loss Account, and\n(e) a trial balance at the end of the month.`,
      tables: [
        { caption: 'Opening balances (₹)', head: ['Account', 'Debit', 'Credit'], rows: (Object.keys(O) as (keyof typeof O)[]).map((k) => (['provision', 'creditors', 'capital'].includes(k) ? [O[k], '—', num(o[k])] : [O[k], num(o[k]), '—'])) },
        { caption: `Transactions of ${month}`, head: ['Particulars', '₹'], rows: (Object.keys(D) as (keyof typeof D)[]).map((k) => [D[k], num(v[k])]) },
      ],
    },
    conventions: [
      `Production overheads are absorbed at ${pct}% of direct wages. The difference goes to the Profit and Loss Account at the end of the month.`,
      'All payments and receipts go through the bank. Depreciation is credited to the provision.',
      'The profit is left in the Profit and Loss Account.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Overheads absorbed: ${inr(v.direct)} × ${pct}% = ${inr(absorbed)}.`,
          `2. Overheads incurred: ${num(v.oil)} + ${num(v.indirect)} + ${num(v.expenses)} + ${num(v.dep)} = ${inr(absorbed - gap)}. ${over ? 'Over' : 'Under'}-absorbed: ${inr(size)}.`,
          `3. Stores: ${num(o.stores)} + ${num(v.bought)} − ${num(v.issued)} − ${num(v.oil)} = ${inr(balanceOf(ledger, C.stores))}.`,
          `4. Finished goods: ${num(o.finished)} + ${num(v.done)} − ${num(v.sold)} = ${inr(closeFinished)}.`,
          `5. Debtors: ${num(o.debtors)} + ${num(v.sales)} − ${num(v.got)} = ${inr(balanceOf(ledger, C.debtors))}.`,
          `6. Provision for depreciation: ${num(o.provision)} + ${num(v.dep)} = ${inr(o.provision + v.dep)}.`,
          `7. Wages paid: ${num(v.direct)} + ${num(v.indirect)} = ${inr(v.direct + v.indirect)}.`,
        ].join('\n'),
      },
      { text: '**(a)**', tables: [ledgerAccount(ledger, C.overhead)] },
      { text: '**(b)**', tables: [ledgerAccount(ledger, C.wip)] },
      { text: '**(c)**', tables: [ledgerAccount(ledger, C.creditors), ledgerAccount(ledger, C.bank)] },
      { text: '**(d)**', tables: [ledgerAccount(ledger, C.profit)] },
      { text: '**(e)**', tables: [trialTable(ledger, `Trial balance at the end of ${month}`)] },
    ],
    guide: [
      step(1, 'Overhead account: four debits, depreciation among them'),
      step(0.5, `Overheads absorbed of ${inr(absorbed)}, and ${inr(size)} ${word} closed to Profit and Loss`),
      step(1, `Work-in-progress account with a closing balance of ${inr(closeWip)}`),
      step(0.5, `Creditors Account with a balance of ${inr(creditors)}`),
      step(1, 'Bank Account: receipts from debtors, and wages, expenses and creditors paid'),
      step(0.5, `Bank balance of ${inr(bank)}`),
      step(1, `Profit and Loss Account with a profit of ${inr(profit)}`),
      step(1, 'Trial balance: machinery, three stocks, debtors and bank on the debit side'),
      step(0.5, `Trial balance agreeing at ${inr(total)}`),
    ],
    watch: [
      'Do not open a General Ledger Adjustment Account. Bank, creditors and debtors take its place.',
      'Depreciation is debited to overheads, but it never touches the bank.',
      'Carry capital, machinery and the provision into the trial balance, though the month hardly changes them.',
    ],
  };
}

function verifyLedger(s: DeskSheet): boolean {
  const f = (k: keyof typeof D) => figure(s, D[k]);
  const pct = Number(/at (\d+)% of direct wages/.exec(s.conventions[0] ?? '')?.[1]);
  // The opening rows are read from their own table, on whichever side they stand.
  const opening = new Map((s.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0], Number((r[1] === '—' ? (r[2] ?? '') : (r[1] ?? '')).replace(/,/g, ''))]));
  const o = (k: keyof typeof O) => opening.get(O[k]) ?? NaN;
  const absorbed = (f('direct') * pct) / 100;
  const gap = absorbed - f('oil') - f('indirect') - f('expenses') - f('dep');
  const wip = o('wip') + f('issued') + f('direct') + absorbed - f('done');
  const bank = o('bank') + f('got') - f('direct') - f('indirect') - f('expenses') - f('paid');
  // The total is taken from the debit side here, though the learner is led to the credit side.
  const total = o('machines') + (o('stores') + f('bought') - f('issued') - f('oil')) + wip + (o('finished') + f('done') - f('sold')) + (o('debtors') + f('sales') - f('got')) + bank;
  return agrees(s, { gap: Math.abs(gap), wip, creditors: o('creditors') + f('bought') - f('paid'), bank, profit: f('sales') - f('sold') + gap, total });
}

export const ledgerUnit = unitOf(1, 'Integrated ledger accounts and a trial balance', 'Five accounts of an integrated ledger and a trial balance', { build: buildLedger, verify: verifyLedger });

// ---------------------------------------------------------------- d2: journal entries

const J = {
  bought: 'Material bought on credit for the store',
  paid: 'Wages paid for the month',
  owed: 'Wages of the month still to be paid',
  direct: 'Wages analysed: jobs',
  indirect: 'Wages analysed: factory upkeep',
  machine: 'Wages analysed: building a machine for the firm’s own use',
  rent: 'Factory rent paid',
  ahead: 'Part of the rent that is for later months',
  dep: 'Depreciation of machinery',
  hours: 'Machine hours worked for jobs',
  rate: 'Overhead rate for a machine hour',
} as const;

function buildJournal(rng: Rng): DeskSheet | null {
  const s5 = (a: number, b: number) => rng.step(a, b, 500);
  const v = { bought: s5(60_000, 1_40_000), paid: 0, owed: s5(3000, 12_000), direct: s5(40_000, 80_000), indirect: s5(9000, 20_000), machine: s5(6000, 18_000), rent: s5(12_000, 30_000), ahead: 0, dep: s5(4000, 12_000), hours: rng.step(500, 1200, 50), rate: rng.step(30, 70, 5) };
  v.ahead = Math.round((v.rent * rng.pick([0.25, 0.4, 0.5])) / 500) * 500;
  const wages = v.direct + v.indirect + v.machine;
  v.paid = wages - v.owed;
  const month = v.rent - v.ahead;
  const incurred = v.indirect + month + v.dep;
  const absorbed = v.hours * v.rate;
  const gap = absorbed - incurred;
  if (Math.abs(gap) < 500 || Math.abs(gap) > 9000) return null;
  const word = gap > 0 ? 'over-absorbed' : 'under-absorbed';
  const [firm, when] = [pickFirm(rng), pickMonth(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'wages', label: `Total debited to ${C.wages}`, unit: 'rupees', value: wages, tolerance: 0, look: 'All wages earned in the month, paid or not.' },
    { id: 'rent', label: 'Rent charged to the month', unit: 'rupees', value: month, tolerance: 0, look: 'Rent paid less the part for later months.' },
    { id: 'incurred', label: 'Production overheads incurred', unit: 'rupees', value: incurred, tolerance: 0, look: 'Indirect wages, rent of the month and depreciation. Wages for the machine are not an overhead.', fromOwn: (own) => v.indirect + (own.rent ?? 0) + v.dep },
    { id: 'absorbed', label: 'Production overheads absorbed', unit: 'rupees', value: absorbed, tolerance: 0, look: 'Machine hours × rate.' },
    { id: 'gap', label: `Production overheads ${word}`, unit: 'rupees', value: Math.abs(gap), tolerance: 0, look: 'Compare overheads absorbed with overheads incurred.', fromOwn: (own) => Math.abs((own.absorbed ?? 0) - (own.incurred ?? 0)) },
  ];

  const entries: JournalEntry[] = [
    { dr: [[C.stores, v.bought]], cr: [[C.creditors, v.bought]], why: 'material taken into the store' },
    { dr: [[C.wages, wages]], cr: [[C.bank, v.paid], ['Outstanding Wages', v.owed]], why: 'wages earned in the month' },
    { dr: [[C.wip, v.direct], [C.overhead, v.indirect], [C.machines, v.machine]], cr: [[C.wages, wages]], why: 'wages analysed' },
    { dr: [[C.overhead, month], ['Prepaid Rent', v.ahead]], cr: [[C.bank, v.rent]], why: 'rent paid, a part of it in advance' },
    { dr: [[C.overhead, v.dep]], cr: [[C.provision, v.dep]], why: 'depreciation of the month' },
    { dr: [[C.wip, absorbed]], cr: [[C.overhead, absorbed]], why: 'overheads absorbed by jobs' },
  ];

  return {
    prompt: {
      text: `${firm} keeps integrated accounts. The following are for ${when}.\n\n(a) Pass the journal entries. (5 marks)\n(b) Find the production overheads under- or over-absorbed. (1 mark)\n(c) Which of your entries would be the same, on both sides, in separate cost books? Give the reason. (1 mark)`,
      tables: [{ head: ['Particulars', 'Details'], rows: (Object.keys(J) as (keyof typeof J)[]).map((k) => [J[k], k === 'hours' ? num(v[k]) : inr(v[k])]) }],
    },
    conventions: [
      'The three amounts of wages analysed cover all the wages earned in the month.',
      'Depreciation is collected in a provision account. It is a cost of the factory.',
      'Overheads are absorbed by jobs only. None are charged to the machine that is being built.',
    ],
    checkpoints,
    answer: [
      { text: `**(a) Journal of ${firm}, ${when}**`, tables: [journal('Journal entries', entries)] },
      {
        text: [
          '**Working notes**',
          `1. Wages of the month: ${inr(v.paid)} + ${inr(v.owed)} = ${inr(wages)}.`,
          `2. Rent of the month: ${inr(v.rent)} − ${inr(v.ahead)} = ${inr(month)}.`,
          `3. Overheads absorbed: ${num(v.hours)} hours × ${inr(v.rate)} = ${inr(absorbed)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Overheads**',
          `Incurred: ${inr(v.indirect)} + ${inr(month)} + ${inr(v.dep)} = ${inr(incurred)}. Absorbed: ${inr(absorbed)}.`,
          `The difference is **${inr(Math.abs(gap))}, ${word}**.`,
        ].join('\n'),
      },
      {
        text: '**(c) Separate cost books**\nOnly entry 6 would be the same, because both its accounts are inside the factory. Entries 1, 2, 4 and 5 credit an account that separate cost books do not have; General Ledger Adjustment would be credited. In entry 3 the wages for the machine would be debited to General Ledger Adjustment, as machinery is not in the cost ledger.',
      },
    ],
    guide: [
      step(0.5, 'Material: stores debited and creditors credited'),
      step(1, `Wages Control debited with ${inr(wages)}; bank and outstanding wages credited`),
      step(1, 'Wages analysed, with those for the machine debited to Machinery'),
      step(1, `Rent: ${inr(month)} to overheads and ${inr(v.ahead)} to prepaid rent`),
      step(0.5, 'Depreciation: overheads debited and the provision credited'),
      step(1, `Overheads absorbed of ${inr(absorbed)} charged to work in progress`),
      step(0.5, `Part (b): overheads incurred of ${inr(incurred)}`),
      step(0.5, `Part (b): ${inr(Math.abs(gap))} ${word}`),
      step(0.5, 'Part (c): only the absorption of overheads'),
      step(0.5, 'Part (c): reason, both accounts are inside the factory'),
    ],
    watch: [
      'Wages still to be paid are a cost of this month. Do not wait for the payment.',
      'Wages for a machine that the firm keeps are neither a job cost nor an overhead.',
      'Check that debits and credits agree in each entry.',
    ],
  };
}

function verifyJournal(s: DeskSheet): boolean {
  const f = (k: keyof typeof J) => figure(s, J[k]);
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const col = (i: number, name: RegExp) => rows.filter((r) => name.test(r[0] ?? '')).reduce((a, r) => a + Number((r[i] ?? '').replace(/,/g, '') || 0), 0);
  if (col(1, /./) !== col(2, /./) || col(1, /Wages Control/) !== col(2, /Wages Control/) || col(2, /To Bank/) !== f('paid') + f('rent')) return false;
  const [incurred, absorbed] = [col(1, /Production Overhead/), col(2, /Production Overhead/)];
  return (
    f('paid') + f('owed') === f('direct') + f('indirect') + f('machine') &&
    incurred === f('indirect') + f('rent') - f('ahead') + f('dep') &&
    absorbed === f('hours') * f('rate') &&
    agrees(s, { wages: f('paid') + f('owed'), rent: f('rent') - f('ahead'), incurred, absorbed, gap: Math.abs(absorbed - incurred) })
  );
}

export const journalUnit = unitOf(2, 'Journal entries in an integrated ledger', 'Six journal entries, the overhead difference and a short comparison', { build: buildJournal, verify: verifyJournal });
