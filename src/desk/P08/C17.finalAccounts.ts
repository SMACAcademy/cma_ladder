/** C17.d3: the Profit and Loss Account and balance sheet drawn from an integrated trial balance. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { account, agrees, figure, inr, num, pickFirm, step, unitsFor, type Entry } from './kit';

const D = {
  machines: 'Machinery, at cost',
  stores: 'Stores Ledger Control',
  wip: 'Work-in-Progress Control',
  finished: 'Finished Goods Control',
  debtors: 'Debtors',
  bank: 'Bank',
  cost: 'Cost of Sales',
  office: 'Office expenses',
  interest: 'Interest on loan',
  overhead: 'Production Overhead Control',
  provision: 'Provision for Depreciation',
  creditors: 'Creditors',
  loan: 'Loan',
  sales: 'Sales',
  capital: 'Capital',
} as const;
type Key = keyof typeof D;
const CREDIT: readonly Key[] = ['provision', 'creditors', 'loan', 'sales', 'capital'];

function build(rng: Rng): DeskSheet | null {
  const s5 = (a: number, b: number) => rng.step(a, b, 500);
  const under = rng.bool();
  const pct = rng.pick([8, 9, 10, 12]);
  const loan = rng.step(50_000, 1_50_000, 10_000);
  const yearly = (loan * pct) / 100;
  const months = rng.pick([6, 9]);
  const v: Record<Key, number> = {
    machines: rng.step(2_00_000, 3_60_000, 5000), stores: s5(18_000, 44_000), wip: s5(12_000, 36_000), finished: s5(16_000, 50_000), debtors: s5(30_000, 70_000), bank: s5(16_000, 60_000),
    cost: rng.step(2_80_000, 4_20_000, 1000), office: s5(20_000, 44_000), interest: (yearly * months) / 12, overhead: s5(2000, 9000),
    provision: s5(30_000, 70_000), creditors: s5(20_000, 50_000), loan, sales: 0, capital: 0,
  };
  const [ahead, bad] = [s5(1500, 6000), s5(1000, 4500)];
  const owing = yearly - v.interest;
  const office = v.office - ahead;
  const gap = under ? v.overhead : -v.overhead;
  v.sales = Math.round(((v.cost + v.office + yearly) * (1.06 + 0.12 * rng.next())) / 1000) * 1000;
  const side = (k: Key) => (k === 'overhead' ? !under : CREDIT.includes(k));
  const keys = Object.keys(D) as Key[];
  const debits = keys.filter((k) => !side(k)).reduce((s, k) => s + v[k], 0);
  v.capital = debits - keys.filter((k) => side(k)).reduce((s, k) => s + v[k], 0);
  const profit = v.sales - v.cost - office - yearly - bad - gap;
  const assets = v.machines - v.provision + v.stores + v.wip + v.finished + v.debtors - bad + ahead + v.bank;
  if (!Number.isInteger(v.interest) || !Number.isInteger(owing) || profit < 10_000 || v.capital < 60_000) return null;
  const word = under ? 'under-absorbed' : 'over-absorbed';
  const firm = pickFirm(rng);

  const debit: Entry[] = [['To Cost of Sales A/c', v.cost], ['To Office expenses', office], ['To Interest on loan', yearly], ['To Bad debts', bad]];
  const credit: Entry[] = [['By Sales A/c', v.sales]];
  if (under) debit.push(['To Production Overhead Control A/c', v.overhead]);
  else credit.push(['By Production Overhead Control A/c', v.overhead]);
  debit.push(['To Net profit', profit]);

  const checkpoints: Checkpoint[] = [
    { id: 'office', label: 'Office expenses of the year', unit: 'rupees', value: office, tolerance: 0, look: 'Take out the part that is paid for the next year.' },
    { id: 'yearly', label: 'Interest of the year', unit: 'rupees', value: yearly, tolerance: 0, look: 'Loan × rate for twelve months, whatever has been paid.' },
    { id: 'profit', label: 'Net profit', unit: 'rupees', value: profit, tolerance: 0, look: `Sales less cost of sales, office expenses, interest and bad debts. Overheads ${word} are ${under ? 'a further charge' : 'added'}.`, fromOwn: (o) => v.sales - v.cost - (o.office ?? 0) - (o.yearly ?? 0) - bad - gap },
    { id: 'debtors', label: 'Debtors in the balance sheet', unit: 'rupees', value: v.debtors - bad, tolerance: 0, look: 'After the bad debts.' },
    { id: 'total', label: 'Total of the balance sheet', unit: 'rupees', value: assets, tolerance: 0, look: 'Capital with the profit, loan, interest still owed and creditors. The assets must give the same total.', fromOwn: (o) => v.capital + (o.profit ?? 0) + v.loan + v.creditors + ((o.yearly ?? 0) - v.interest) },
  ];

  const capitalSide: [string, string][] = [
    ['Capital', num(v.capital)],
    ['Add: Net profit', num(profit)],
    ['Loan', num(v.loan)],
    ['Interest outstanding', num(owing)],
    ['Creditors', num(v.creditors)],
  ];
  const assetSide: [string, string][] = [
    [`Machinery, ${num(v.machines)} less ${num(v.provision)}`, num(v.machines - v.provision)],
    ['Stores', num(v.stores)],
    ['Work in progress', num(v.wip)],
    ['Finished goods', num(v.finished)],
    [`Debtors, ${num(v.debtors)} less ${num(bad)}`, num(v.debtors - bad)],
    ['Prepaid expenses', num(ahead)],
    ['Bank', num(v.bank)],
  ];

  return {
    prompt: {
      text: `The integrated ledger of ${firm} gives the trial balance below at 31 March 2026.\n\nPrepare (a) the Profit and Loss Account for the year and (b) the balance sheet at 31 March 2026.`,
      tables: [{ caption: 'Trial balance (₹)', head: ['Account', 'Debit', 'Credit'], rows: keys.map((k) => (side(k) ? [D[k], '—', num(v[k])] : [D[k], num(v[k]), '—'])) }],
    },
    conventions: [
      `Office expenses of ${inr(ahead)} are paid in advance for the next year.`,
      `The loan was taken before the year began and bears interest at ${pct}% a year. Interest has been paid for ${months} months.`,
      `Debtors of ${inr(bad)} are bad and have to be written off. The balance of Production Overhead Control is closed to the Profit and Loss Account.`,
      'Cost of sales includes the selling expenses. Depreciation of the year is in the trial balance already. Income tax is left out.',
    ],
    checkpoints,
    answer: [
      { text: '**(a)**', tables: [account('Profit and Loss Account, 2025-26', ['₹'], debit, credit)] },
      {
        text: '**(b)**',
        tables: [
          {
            caption: 'Balance sheet at 31 March 2026',
            head: ['Capital and liabilities', '₹', 'Assets', '₹'],
            rows: [...assetSide.map((a, i) => [...(capitalSide[i] ?? ['', '']), ...a]), ['**Total**', `**${num(assets)}**`, '**Total**', `**${num(assets)}**`]],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Office expenses: ${inr(v.office)} − ${inr(ahead)} = ${inr(office)}.`,
          `2. Interest of the year: ${inr(loan)} × ${pct}% = ${inr(yearly)}. Still owed: ${inr(yearly)} − ${inr(v.interest)} = ${inr(owing)}.`,
          `3. Production Overhead Control has a ${under ? 'debit' : 'credit'} balance: overheads are ${word} by ${inr(v.overhead)}, which is ${under ? 'a charge' : 'a gain'} of the year.`,
          `4. Debtors: ${inr(v.debtors)} − ${inr(bad)} = ${inr(v.debtors - bad)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, 'Profit and Loss Account: sales and cost of sales'),
      step(1, `Office expenses of ${inr(office)}, without the prepaid part`),
      step(1, `Interest of ${inr(yearly)} for the whole year`),
      step(0.5, 'Bad debts charged'),
      step(1, `Overheads ${word} of ${inr(v.overhead)} on the ${under ? 'debit' : 'credit'} side`),
      step(0.5, `Net profit of ${inr(profit)}`),
      step(1, 'Balance sheet: machinery after depreciation, and the three stocks'),
      step(1, 'Prepaid expenses among the assets, interest outstanding among the liabilities'),
      step(0.5, `Both sides agreeing at ${inr(assets)}`),
    ],
    watch: [
      'Each adjustment has two effects: one in the Profit and Loss Account and one in the balance sheet.',
      'A debit balance of Production Overhead Control means under-absorption, a credit balance over-absorption.',
      'Work in progress is an asset. It is easy to leave out.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const read = (x: string | undefined) => (x === '—' ? 0 : Number((x ?? '').replace(/,/g, '')));
  const total = (i: number) => rows.reduce((a, r) => a + read(r[i]), 0);
  if (total(1) !== total(2)) return false;
  const rule = s.conventions.join(' ');
  const [ahead = NaN, bad = NaN] = [...rule.matchAll(/₹ ([\d,]+)/g)].map((m) => read(m[1]));
  const pct = Number(/at (\d+)% a year/.exec(rule)?.[1]);
  const f = (k: Key, col = 1) => figure(s, D[k], col);
  const yearly = (f('loan', 2) * pct) / 100;
  const line = rows.find((r) => r[0] === D.overhead);
  const over = read(line?.[2]) - read(line?.[1]);
  const office = f('office') - ahead;
  const profit = f('sales', 2) + over - (f('cost') + office + yearly + bad);
  // Assets are added from the trial balance; the learner's check comes from the other side.
  const assets = (['machines', 'stores', 'wip', 'finished', 'debtors', 'bank'] as const).reduce((a, k) => a + f(k), 0) - f('provision', 2) - bad + ahead;
  const liabilities = f('capital', 2) + profit + f('loan', 2) + (yearly - f('interest')) + f('creditors', 2);
  return assets === liabilities && agrees(s, { office, yearly, profit, debtors: f('debtors') - bad, total: assets });
}

export const finalAccountsUnit = unitsFor('C17')(3, 'Final accounts from an integrated ledger', 'A Profit and Loss Account and a balance sheet with adjustments', { build, verify });
