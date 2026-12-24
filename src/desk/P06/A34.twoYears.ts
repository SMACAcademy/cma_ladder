/** A34.d1: both provisions on debtors over two years, with their accounts and the balance sheet lines. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { debtorsAtYearEnd } from '@/engine/accounting/doubtfulDebts';
import { grab, money, pickTrader, statement } from './A29.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

type Line = readonly [string, number];
const YEARS = ['2024-25', '2025-26'] as const;
const ENDS = ['31 March 2025', '31 March 2026'] as const;
const STARTS = ['1 April 2024', '1 April 2025'] as const;

function build(rng: Rng): DeskSheet | null {
  const [bad, disc] = [rng.pick([4, 5]), rng.pick([2, 3])];
  const debtors = [rng.step(80_000, 1_60_000, 5000), rng.step(80_000, 1_60_000, 5000)] as const;
  const lost = [rng.step(2000, 7000, 100), rng.step(2000, 7000, 100)] as const;
  const given = [rng.step(1200, 3500, 50), rng.step(1200, 3500, 50)] as const;
  const [open, openDisc] = [rng.step(3000, 7000, 100), rng.step(1300, 2800, 50)];
  const res = debtors.map((d) => debtorsAtYearEnd({ debtors: d, ratePct: bad, discountPct: disc }));
  const [a, b] = res as [(typeof res)[0], (typeof res)[0]];
  const charge = [lost[0] + a.provision - open, lost[1] + b.provision - a.provision] as const;
  const cost = [given[0] + a.discountProvision - openDisc, given[1] + b.discountProvision - a.discountProvision] as const;
  if (!clean(a.provision, b.provision, a.discountProvision, b.discountProvision) || Math.min(...charge, ...cost) < 600 || debtors[0] === debtors[1] || new Set([...charge, ...cost, b.net]).size < 5) return null;
  const firm = pickTrader(rng);
  const accounts = (name: string, opening: number, uses: readonly number[], close: readonly number[], fill: readonly number[], used: string) =>
    YEARS.map((y, i) => account(`${name}, ${y}`, ['₹'], [[`${ENDS[i]} To ${used} A/c`, uses[i] as number], [`${ENDS[i]} To Balance c/d`, close[i] as number]] as Line[], [[`${STARTS[i]} By Balance b/d`, i === 0 ? opening : (close[0] as number)], [`${ENDS[i]} By Profit and Loss A/c`, fill[i] as number]] as Line[]));
  return {
    prompt: {
      text: `${firm} keeps a provision for doubtful debts of ${bad}% and a provision for discount on debtors of ${disc}%. On 1 April 2024 the balances were ${inr(open)} and ${inr(openDisc)}.\n\nPrepare both provision accounts for the two years, and show the debtors in the Balance Sheets of 31 March 2025 and 31 March 2026.`,
      tables: [{ head: ['Particulars', '2024-25 ₹', '2025-26 ₹'], rows: [['Bad debts written off', ...lost.map(num)], ['Discount allowed', ...given.map(num)], ['Debtors on 31 March, after these amounts', ...debtors.map(num)]] }],
    },
    conventions: ['Bad debts and discount allowed are transferred to the two provision accounts at the end of each year.'],
    checkpoints: [
      money('first', 'Provision for doubtful debts on 31 March 2025', a.provision, 'The rate on the debtors of that day.'),
      money('charge', 'Charge for doubtful debts in 2025-26', charge[1], 'Bad debts, new balance and the balance brought forward.', (o) => lost[1] + b.provision - (o.first ?? 0)),
      money('disc', 'Provision for discount on 31 March 2026', b.discountProvision, 'Only good debtors will take a discount.'),
      money('cost', 'Charge for discount in 2025-26', cost[1], 'The same pattern as for doubtful debts.', (o) => given[1] + (o.disc ?? 0) - a.discountProvision),
      money('net', 'Net debtors on 31 March 2026', b.net, 'Deduct both provisions.', (o) => debtors[1] - b.provision - (o.disc ?? 0)),
    ],
    answer: [
      { text: '**1. Provision for doubtful debts**', tables: accounts('Provision for Doubtful Debts Account', open, lost, [a.provision, b.provision], charge, 'Bad Debts') },
      { text: '**2. Provision for discount on debtors**', tables: accounts('Provision for Discount on Debtors Account', openDisc, given, [a.discountProvision, b.discountProvision], cost, 'Discount Allowed') },
      {
        text: '**3. Balance Sheets (assets side)**',
        tables: [
          statement('Debtors', [
            ['Debtors', debtors[0], debtors[1]],
            ['Less: provision for doubtful debts', -a.provision, -b.provision],
            ['Good debtors', debtors[0] - a.provision, debtors[1] - b.provision],
            ['Less: provision for discount on debtors', -a.discountProvision, -b.discountProvision],
            ['**Net debtors**', a.net, b.net],
          ], [`${ENDS[0]} ₹`, `${ENDS[1]} ₹`]),
        ],
      },
      { text: `**4. Workings for 2025-26**\n- Provision for doubtful debts: ${inr(debtors[1])} × ${bad}% = ${inr(b.provision)}.\n- Provision for discount: (${inr(debtors[1])} − ${inr(b.provision)}) × ${disc}% = ${inr(b.discountProvision)}.` },
    ],
    guide: [
      step(1, `Opening balances of ${inr(open)} and ${inr(openDisc)} on the credit side`),
      step(1, 'Bad debts and discounts of each year on the debit side of the correct account'),
      step(1, `Provisions for doubtful debts of ${inr(a.provision)} and ${inr(b.provision)} carried down`),
      step(1, `Provisions for discount of ${inr(a.discountProvision)} and ${inr(b.discountProvision)}, on good debtors only`),
      step(1, `Charges for doubtful debts of ${inr(charge[0])} and ${inr(charge[1])}`),
      step(1, `Charges for discount of ${inr(cost[0])} and ${inr(cost[1])}`),
      step(1, `Net debtors of ${inr(a.net)} and ${inr(b.net)}`),
    ],
    watch: [
      'The debtors are given after the bad debts. Do not deduct these again.',
      'Work out the provision for discount after the provision for doubtful debts.',
      'The closing balance of the first year opens the second.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const at = (i: number, k: number) => Number((rows[i]?.[k] ?? 'NaN').replace(/,/g, ''));
  const [p, d] = [grab(s, /doubtful debts of (\d+)%/) / 100, grab(s, /discount on debtors of (\d+)%/) / 100];
  const first = at(2, 1) * p;
  const [close, good0, good1] = [at(2, 2) * p, at(2, 1) * (1 - p), at(2, 2) * (1 - p)];
  return agrees(s, { first, charge: close - (first - at(0, 2)), disc: good1 * d, cost: good1 * d - (good0 * d - at(1, 2)), net: good1 * (1 - d) });
}

export const twoYearsUnit = unitsFor('A34')(1, 'Two provisions over two years', 'Both provision accounts for two years, and debtors in the Balance Sheet', { build, verify });
