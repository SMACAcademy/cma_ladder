/** A30.d3: adjusting entries, the adjusted trial balance and the closing entries. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, listed, money, pickTrader } from './A29.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [plant, open, bought, wages, insurance, debtors, bank, drawn] = [rng.step(80_000, 1_60_000, 5000), rng.step(30_000, 60_000, 1000), rng.step(2_00_000, 3_50_000, 5000), rng.step(30_000, 60_000, 500), rng.step(6000, 14_000, 500), rng.step(40_000, 80_000, 1000), rng.step(15_000, 40_000, 500), rng.step(8000, 20_000, 1000)];
  const creditors = rng.step(30_000, 60_000, 1000);
  const close = open + rng.pick([-1, 1]) * rng.step(4000, 18_000, 1000);
  const [owed, ahead, rate] = [rng.step(2000, 6000, 100), rng.step(1000, 4000, 100), rng.pick([10, 15])];
  const worn = (plant * rate) / 100;
  const cost = open + bought - close;
  const sales = cost + rng.step(90_000, 1_50_000, 5000);
  const total = plant + open + bought + wages + insurance + debtors + bank + drawn;
  const capital = total - creditors - sales;
  const adjusted = total + owed + worn;
  const [wageCost, cover] = [wages + owed, insurance - ahead];
  const profit = sales - cost - wageCost - cover - worn;
  const last = capital + profit - drawn;
  if (!clean(worn) || capital < 50_000 || profit < 8000 || new Set([cost, adjusted, profit, last, total]).size < 5) return null;
  const firm = pickTrader(rng);
  return {
    prompt: {
      text: `The trial balance of ${firm} on 31 March 2026 is given before any adjustment.\n\nPass the adjusting entries. Draw up the adjusted trial balance. Pass the closing entries, and find the net profit and the capital on 31 March 2026.`,
      tables: [
        { head: ['Account', 'Dr. ₹', 'Cr. ₹'], rows: [
          ...([['Machinery', plant], ['Stock, 1 April 2025', open], ['Purchases', bought], ['Wages', wages], ['Insurance', insurance], ['Debtors', debtors], ['Bank', bank], ['Drawings', drawn]] as const).map(([l, x]) => [l, num(x), '—']),
          ...([['Creditors', creditors], ['Sales', sales], ['Capital', capital]] as const).map(([l, x]) => [l, '—', num(x)]), ['**Total**', `**${num(total)}**`, `**${num(total)}**`],
        ] },
        listed(['Adjustment', 'Facts'], [['(a)', `Stock on 31 March 2026: ${inr(close)}.`], ['(b)', `Wages of ${inr(owed)} for March are not yet paid.`], ['(c)', `Insurance of ${inr(ahead)} covers the time after 31 March 2026.`], ['(d)', `Depreciation on machinery is ${rate}% of the cost.`]]),
      ],
    },
    conventions: ['Open a Cost of Goods Sold Account for opening stock, purchases and closing stock. Credit depreciation to an Accumulated Depreciation Account. Close all incomes and expenses to one Profit and Loss Account.'],
    checkpoints: [
      money('cost', 'Balance of the Cost of Goods Sold Account', cost, 'Opening stock and purchases, less what is still there.'),
      money('total', 'Total of the adjusted trial balance', adjusted, 'Which adjustments create a new debit and a new credit?'),
      money('profit', 'Net profit', profit, 'Use the adjusted balances of the expenses.', (o) => sales - (o.cost ?? 0) - wageCost - cover - worn),
      money('capital', 'Capital on 31 March 2026', last, 'Profit and drawings are both closed to it.', (o) => capital + (o.profit ?? 0) - drawn),
    ],
    answer: [
      {
        text: '**1. Adjusting entries**',
        tables: [
          journal('Journal, 31 March 2026', [
            { on: '(a)', dr: [['Cost of Goods Sold', open + bought]], cr: [['Stock (1 April 2025)', open], ['Purchases', bought]], being: 'opening stock and purchases transferred' },
            { on: '(a)', dr: [['Stock (31 March 2026)', close]], cr: [['Cost of Goods Sold', close]], being: 'closing stock entered' },
            { on: '(b)', dr: [['Wages', owed]], cr: [['Wages Payable', owed]], being: 'wages of March not yet paid' },
            { on: '(c)', dr: [['Prepaid Insurance', ahead]], cr: [['Insurance', ahead]], being: 'insurance paid for the next year' },
            { on: '(d)', dr: [['Depreciation', worn]], cr: [['Accumulated Depreciation', worn]], being: 'depreciation of the year' },
          ]),
        ],
      },
      {
        text: '**2. Adjusted trial balance**',
        tables: [
          {
            caption: `Adjusted trial balance of ${firm} on 31 March 2026`,
            head: ['Account', 'Dr. ₹', 'Cr. ₹'],
            rows: [
              ...([['Machinery', plant], ['Stock, 31 March 2026', close], ['Cost of Goods Sold', cost], ['Wages', wageCost], ['Insurance', cover], ['Prepaid Insurance', ahead], ['Depreciation', worn], ['Debtors', debtors], ['Bank', bank], ['Drawings', drawn]] as const).map(([l, x]) => [l, num(x), '']),
              ...([['Creditors', creditors], ['Wages Payable', owed], ['Accumulated Depreciation', worn], ['Sales', sales], ['Capital', capital]] as const).map(([l, x]) => [l, '', num(x)]),
              ['**Total**', `**${num(adjusted)}**`, `**${num(adjusted)}**`],
            ],
          },
        ],
      },
      {
        text: `**3. Closing entries**\n\nNet profit: ${inr(sales)} − ${inr(cost + wageCost + cover + worn)} = ${inr(profit)}. Capital on 31 March 2026: ${inr(capital)} + ${inr(profit)} − ${inr(drawn)} = ${inr(last)}.`,
        tables: [
          journal('Journal, 31 March 2026 (closing)', [
            { dr: [['Sales', sales]], cr: [['Profit and Loss', sales]], being: 'income closed' },
            { dr: [['Profit and Loss', cost + wageCost + cover + worn]], cr: [['Cost of Goods Sold', cost], ['Wages', wageCost], ['Insurance', cover], ['Depreciation', worn]], being: 'expenses closed' },
            { dr: [['Profit and Loss', profit]], cr: [['Capital', profit]], being: 'net profit taken to capital' },
            { dr: [['Capital', drawn]], cr: [['Drawings', drawn]], being: 'drawings closed' },
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Entries for stock, with a cost of goods sold of ${inr(cost)}`),
      step(1, `Entries for wages payable of ${inr(owed)} and prepaid insurance of ${inr(ahead)}`),
      step(1, `Depreciation of ${inr(worn)} credited to a separate account`),
      step(1, 'Adjusted trial balance with every account on its side'),
      step(1, `Total of ${inr(adjusted)} in both columns`),
      step(1, `Closing entries that lead to a net profit of ${inr(profit)}`),
      step(1, `Profit and drawings taken to capital, now ${inr(last)}`),
    ],
    watch: ['Only the unpaid wages and the depreciation lengthen the trial balance. The other adjustments move amounts.', 'Prepaid Insurance and Accumulated Depreciation are not closed. They run on into the next year.', 'Close Drawings to Capital and not to Profit and Loss.'],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const v = (l: string) => { const r = rows.find((x) => x[0] === l); return Number(((r?.[1] === '—' ? r[2] : r?.[1]) ?? 'NaN').replace(/,/g, '')); };
  const [close, owed, ahead, rate] = [/2026: ₹ ([\d,]+)/, /Wages of ₹ ([\d,]+)/, /Insurance of ₹ ([\d,]+)/, /is (\d+)% of the cost/].map((re) => grab(s, re)) as [number, number, number, number];
  const worn = (v('Machinery') * rate) / 100;
  const net = v('Machinery') - worn + close + ahead + v('Debtors') + v('Bank') - v('Creditors') - owed;
  return agrees(s, {
    cost: v('Purchases') + (v('Stock, 1 April 2025') - close),
    total: v('Creditors') + v('Sales') + v('Capital') + owed + worn,
    capital: net,
    profit: net - v('Capital') + v('Drawings'),
  });
}

export const adjustUnit = unitsFor('A30')(3, 'Adjusted trial balance and closing entries', 'Adjusting entries, adjusted trial balance, closing entries and capital', { build, verify });
