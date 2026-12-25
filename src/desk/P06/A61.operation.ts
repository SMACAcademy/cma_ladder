/** A61.d3: the trial balance of a non-integral foreign operation brought to rupees, with the translation reserve. */
import { toDecimals } from '@/engine/math/round';
import { rate } from '@/generators/A/A60.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inText, money, pickCompany, statement } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const D = { machines: 'Machinery, less depreciation', stock: 'Stock, 31 March 2027', debtors: 'Debtors', bank: 'Bank', cogs: 'Cost of goods sold', expenses: 'Expenses, with depreciation' } as const;
const C = { capital: 'Capital from the company', creditors: 'Creditors', sales: 'Sales' } as const;

function build(rng: Rng): DeskSheet | null {
  const capital = rng.step(60_000, 95_000, 5000);
  const profit = rng.step(8000, 24_000, 2000);
  const creditors = rng.step(8000, 24_000, 2000);
  const cogs = rng.step(50_000, 80_000, 2000);
  const expenses = rng.step(12_000, 24_000, 1000);
  const sales = cogs + expenses + profit;
  const machines = rng.step(40_000, 60_000, 2000);
  const stock = rng.step(12_000, 24_000, 2000);
  const debtors = rng.step(14_000, 26_000, 2000);
  const bank = capital + profit + creditors - machines - stock - debtors;
  const open = rng.step(84, 90, 0.5);
  const avg = open + rng.step(0.5, 2, 0.5);
  const close = avg + rng.step(0.5, 2, 0.5);
  if (bank < 4000 || bank > 40_000 || sales > 99_000) return null;
  const assets = machines + stock + debtors + bank;
  const reserve = capital * (close - open) + profit * (close - avg);
  const debit = assets * close + (cogs + expenses) * avg;
  if (!clean(reserve, profit * avg, assets * close, debit)) return null;
  const who = pickCompany(rng);
  const dr = (l: string, x: number, at: number): [string, string, string, number, null] => [l, num(x), toDecimals(at, 2), x * at, null];
  const cr = (l: string, x: number, at: number): [string, string, string, null, number] => [l, num(x), toDecimals(at, 2), null, x * at];
  return {
    prompt: {
      text: `${who} opened a factory abroad on 1 April 2026. The factory makes and sells its own goods there, buys and borrows locally, and is a **non-integral** foreign operation. Its trial balance in US dollars on 31 March 2027 is given below. Capital was sent on 1 April 2026, and the machinery was bought on that day. The rate for a dollar was ${rate(open)} on 1 April 2026, ${rate(avg)} on the average of the year and ${rate(close)} on 31 March 2027. Bring the trial balance to rupees, find the foreign currency translation reserve and prove it. At what amount would the machinery stand if the operation were integral?`,
      tables: [
        {
          caption: 'Trial balance on 31 March 2027 (US$)',
          head: ['Account', 'Debit', 'Credit'],
          rows: [
            [D.machines, num(machines), '—'], [D.stock, num(stock), '—'], [D.debtors, num(debtors), '—'], [D.bank, num(bank), '—'], [D.cogs, num(cogs), '—'], [D.expenses, num(expenses), '—'],
            [C.capital, '—', num(capital)], [C.creditors, '—', num(creditors)], [C.sales, '—', num(sales)],
            ['Total', num(assets + cogs + expenses), num(capital + creditors + sales)],
          ],
        },
      ],
    },
    conventions: ['The average rate is close to the actual rates of the year.'],
    checkpoints: [
      money('assets', 'Total assets in rupees', assets * close, 'Every asset takes the same rate here, whether it is money or not.'),
      money('profit', 'Profit of the operation in rupees', profit * avg, 'Income and expenses take the average rate.'),
      money('reserve', 'Foreign currency translation reserve', reserve, 'Assets less creditors, less capital at its first rate, less profit.', (o) => (o.assets ?? 0) - creditors * close - capital * open - (o.profit ?? 0)),
      money('total', 'Total of the trial balance in rupees', debit, 'Assets and costs on one side. Capital, creditors, sales and the reserve on the other.', (o) => capital * open + creditors * close + sales * avg + (o.reserve ?? 0)),
      money('own', 'Machinery, if the operation were integral', machines * open, 'It would then be translated as if the company had bought it.'),
    ],
    answer: [
      {
        text: '**1. Trial balance in rupees**',
        tables: [
          statement('Trial balance on 31 March 2027', [
            dr(D.machines, machines, close), dr(D.stock, stock, close), dr(D.debtors, debtors, close), dr(D.bank, bank, close), dr(D.cogs, cogs, avg), dr(D.expenses, expenses, avg),
            cr(C.capital, capital, open), cr(C.creditors, creditors, close), cr(C.sales, sales, avg),
            ['Foreign currency translation reserve', '', '', null, reserve],
            ['**Total**', '', '', debit, debit],
          ], ['US$', 'Rate', 'Debit ₹', 'Credit ₹'], 'Account'),
        ],
      },
      {
        text: [
          '**2. Proof of the reserve**',
          `Total assets: ${num(assets)} × ${rate(close)} = ${inr(assets * close)}.`,
          `Profit: ${num(sales)} − ${num(cogs)} − ${num(expenses)} = US$ ${num(profit)}, at ${rate(avg)} = ${inr(profit * avg)}.`,
          `On capital: ${num(capital)} × ${rate(close - open)} = ${inr(capital * (close - open))}.`,
          `On profit: ${num(profit)} × ${rate(close - avg)} = ${inr(profit * (close - avg))}.`,
          `Reserve: ${inr(capital * (close - open))} + ${inr(profit * (close - avg))} = ${inr(reserve)}. It is shown in shareholders’ funds, and not in the statement of profit and loss.`,
        ].join('\n'),
      },
      { text: `**3. If the operation were integral**\nThe machinery would keep the rate of its purchase date: ${num(machines)} × ${rate(open)} = ${inr(machines * open)}. The exchange difference would then go to profit and loss.` },
    ],
    guide: [
      step(1, 'All assets translated at the closing rate, machinery and stock with them'),
      step(0.5, 'Creditors at the closing rate'),
      step(1, 'Sales, cost of goods sold and expenses at the average rate'),
      step(0.5, 'Capital at the rate of the day on which it was sent'),
      step(1, `The reserve of ${inr(reserve)} found as the balancing figure`),
      step(1, 'The reserve proved from capital and profit'),
      step(1, 'The reserve placed in shareholders’ funds, and not in profit'),
      step(1, `Machinery at ${inr(machines * open)} for an integral operation`),
    ],
    watch: [
      'For a non-integral operation even machinery at cost takes the closing rate.',
      'A balancing figure can hide a slip. Prove it from opening net assets and profit.',
      'Depreciation is an expense here, so it takes the average rate with the other expenses.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const d = (k: keyof typeof D) => figure(s, D[k], 1);
  const c = (k: keyof typeof C) => figure(s, C[k], 2);
  const [open = NaN, avg = NaN, close = NaN] = inText(s);
  const net = d('machines') + d('stock') + d('debtors') + d('bank');
  const profit = c('sales') - d('cogs') - d('expenses');
  if (net !== c('capital') + profit + c('creditors')) return false;
  const reserve = c('capital') * (close - open) + profit * (close - avg);
  return agrees(s, { assets: net * close, profit: profit * avg, reserve, total: net * close + (d('cogs') + d('expenses')) * avg, own: d('machines') * open });
}

export const operationUnit = unitsFor('A61')(3, 'A factory abroad brought to rupees', 'A trial balance in rupees, with the translation reserve proved', { build, verify });
