/** A40.d1: the profit of a sole trader from two lists of balances, with adjustments and a final statement of affairs. */
import { profitByComparison } from '@/engine/accounting/incompleteRecords';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, pickPerson, read, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const L = { stock: 'Stock', debtors: 'Debtors', furniture: 'Furniture', van: 'Delivery van, at cost', bank: 'Cash and bank', creditors: 'Creditors', loan: 'Loan from a bank' } as const;
type Key = keyof typeof L;
const OWNED = ['stock', 'debtors', 'furniture', 'van', 'bank'] as const;
const OWED = ['creditors', 'loan'] as const;
const net = (v: (x: Key) => number) => OWNED.reduce((a, x) => a + v(x), 0) - OWED.reduce((a, x) => a + v(x), 0);

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const [dep, pct] = [rng.pick([10, 20]), 5];
  const furniture = k(30_000, 80_000, 2000);
  const a: Record<Key, number> = { stock: k(40_000, 90_000), debtors: k(30_000, 70_000), furniture, van: 0, bank: k(8000, 24_000), creditors: k(20_000, 50_000), loan: 0 };
  const z: Record<Key, number> = { stock: k(50_000, 1_10_000), debtors: k(40_000, 90_000, 1000), furniture, van: k(80_000, 1_60_000, 4000), bank: k(8000, 30_000), creditors: k(20_000, 60_000), loan: k(20_000, 60_000, 1000) };
  const [month, goods, fresh, rent, ahead] = [k(3000, 8000), k(3000, 9000), k(15_000, 50_000, 1000), k(2000, 8000), k(1000, 4000)];
  const [wornF, wornV, reserve] = [(furniture * dep) / 100, (z.van * dep) / 200, (z.debtors * pct) / 100];
  const [opening, draft] = [net((x) => a[x]), net((x) => z[x])];
  const closing = draft - wornF - wornV - reserve - rent + ahead;
  const drawings = 12 * month + goods;
  const profit = profitByComparison({ opening, closing, drawings, fresh });
  const total = closing + z.creditors + z.loan + rent;
  if (!clean(wornF, wornV, reserve) || profit < 30_000 || opening < 60_000 || closing === opening) return null;
  const who = pickPerson(rng);
  const line = (v: Record<Key, number>, keys: readonly Key[]): [string, number][] => keys.map((x) => [L[x], v[x]]);

  return {
    prompt: {
      text: `${who} runs a shop and keeps only a cash notebook. The lists below were made on the first and the last day of the year. Find the profit for the year ended 31 March 2026, show the Capital Account, and draw up the final statement of affairs.`,
      tables: [listOf('Listed balances', [...OWNED, ...OWED].map((x): [string, number, number] => [L[x], a[x], z[x]]), ['1 April 2025', '31 March 2026'])],
    },
    conventions: [
      `Cash of ${inr(month)} was drawn every month, and goods costing ${inr(goods)} were taken home during the year.`,
      `On 1 August 2025 a life policy of the owner matured, and ${inr(fresh)} of it was paid into the business.`,
      `Rent of ${inr(rent)} for March 2026 is unpaid, and insurance of ${inr(ahead)} is prepaid. The list contains neither.`,
      `Furniture and the van lose ${dep}% a year. The van was bought on 1 October 2025. The furniture is listed at its value of 1 April 2025.`,
      `A provision of ${pct}% of debtors is needed on 31 March 2026.`,
    ],
    checkpoints: [
      check('opening', 'Capital on 1 April 2025', opening, 'Assets less creditors on the first day.'),
      check('closing', 'Capital on 31 March 2026, after all adjustments', closing, 'The listed assets less the listed debts, then depreciation, the provision, the rent and the insurance.'),
      check('drawings', 'Total drawings', drawings, 'Twelve months of cash, and the goods at cost.'),
      check('profit', 'Net profit', profit, 'Closing capital and drawings, less the money brought in and the opening capital.', (o) => (o.closing ?? 0) + (o.drawings ?? 0) - fresh - (o.opening ?? 0)),
      check('total', 'Total of the final statement of affairs', total, 'Your closing capital and the three debts.', (o) => (o.closing ?? 0) + z.creditors + z.loan + rent),
    ],
    answer: [
      {
        text: '**Statements of affairs from the lists**',
        tables: [
          twoSided('Statement of affairs on 1 April 2025', [...line(a, OWED), ['Capital (balancing figure)', opening]], line(a, OWNED), ['Liabilities', 'Assets']),
          twoSided('Statement of affairs on 31 March 2026, before adjustments', [...line(z, OWED), ['Capital (balancing figure)', draft]], line(z, OWNED), ['Liabilities', 'Assets']),
        ],
      },
      {
        text: '**Statement of profit for the year ended 31 March 2026**',
        tables: [
          listOf('Closing capital after adjustments', [
            ['Capital before adjustments', draft], [`Less: Depreciation, ${num(wornF)} + ${num(wornV)}`, wornF + wornV], ['Less: Provision for doubtful debts', reserve], ['Less: Rent outstanding', rent], ['Add: Insurance prepaid', ahead], ['**Closing capital**', closing],
          ]),
          listOf('Profit', [['Closing capital', closing], ['Add: Drawings', drawings], ['Less: Capital brought in', fresh], ['Less: Opening capital', opening], ['**Net profit**', profit]]),
        ],
      },
      {
        text: '**Capital Account and final statement of affairs**',
        tables: [
          account('Capital Account', ['₹'],
            [['To Drawings, cash', 12 * month], ['To Drawings, goods', goods], ['To Balance c/d', closing]],
            [['By Balance b/d', opening], ['By Bank, life policy', fresh], ['By Net profit', profit]]),
          twoSided('Final statement of affairs on 31 March 2026',
            [['Capital', closing], ...line(z, OWED), ['Outstanding rent', rent]],
            [['Stock', z.stock], [`Debtors, ${num(z.debtors)} − ${num(reserve)}`, z.debtors - reserve], [`Furniture, ${num(furniture)} − ${num(wornF)}`, furniture - wornF], [`Delivery van, ${num(z.van)} − ${num(wornV)}`, z.van - wornV], ['Prepaid insurance', ahead], ['Cash and bank', z.bank]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Depreciation: furniture ${inr(furniture)} × ${dep}% = ${inr(wornF)}; van ${inr(z.van)} × ${dep}% × 6/12 = ${inr(wornV)}.`,
          `2. Provision: ${inr(z.debtors)} × ${pct}% = ${inr(reserve)}.`,
          `3. Drawings: 12 × ${inr(month)} + ${inr(goods)} = ${inr(drawings)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Opening capital of ${inr(opening)} from a statement of affairs`),
      step(1, `Closing capital of ${inr(draft)} before any adjustment`),
      step(1, `Depreciation of ${inr(wornF)} and ${inr(wornV)}, the van for six months only`),
      step(0.5, 'Provision, unpaid rent and prepaid insurance adjusted'),
      step(1, `Drawings of ${inr(drawings)}, with the goods at cost`),
      step(0.5, 'The life policy treated as fresh capital'),
      step(1, `Net profit of ${inr(profit)}`),
      step(1, `Final statement of affairs agreeing at ${inr(total)}`),
    ],
    watch: [
      'Make each adjustment in one place only: in the closing capital here, and not in the statement of profit again.',
      'The goods taken home are not in the stock that was counted. They are added back as drawings, and nothing is deducted for them.',
      'The money from the life policy is in the bank balance. Without a deduction it would be counted as profit.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const at = (c: number) => (x: Key) => read(s, L[x], c);
  const [month = NaN, goods = NaN, fresh = NaN, rent = NaN, ahead = NaN] = noteFigures(s);
  const [dep = NaN, pct = NaN] = notePercents(s);
  const z = at(2);
  const opening = net(at(1));
  const closing = z('stock') + (z('debtors') * (100 - pct)) / 100 + (z('furniture') * (100 - dep)) / 100 + (z('van') * (200 - dep)) / 200 + ahead + z('bank') - z('creditors') - z('loan') - rent;
  const drawings = 12 * month + goods;
  return agrees(s, { opening, closing, drawings, profit: closing + drawings - fresh - opening, total: closing + z('creditors') + z('loan') + rent });
}

export const traderUnit = unitsFor('A40')(1, 'Profit of a sole trader from two lists', 'Statements of affairs, a statement of profit and a Capital Account', { build, verify });
