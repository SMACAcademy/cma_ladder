/** A40.d2: the profit of two partners from combined capitals, its division, and their capital accounts. */
import { profitByComparison } from '@/engine/accounting/incompleteRecords';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, read, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const L = { stock: 'Stock', debtors: 'Debtors', machinery: 'Machinery', bank: 'Bank', creditors: 'Creditors', bills: 'Bills payable' } as const;
type Key = keyof typeof L;
const OWNED = ['stock', 'debtors', 'machinery', 'bank'] as const;
const OWED = ['creditors', 'bills'] as const;
const net = (v: (x: Key) => number) => OWNED.reduce((a, x) => a + v(x), 0) - OWED.reduce((a, x) => a + v(x), 0);
const PAIRS = [['Asha', 'Bimal'], ['Chetan', 'Divya'], ['Esha', 'Firoz'], ['Gita', 'Hari']] as const;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const [a, b] = rng.pick(PAIRS);
  const [x, y] = rng.pick([[3, 2], [2, 1], [3, 1]] as const);
  const [rate, dep] = [rng.pick([5, 6, 8, 10]), 10];
  const machinery = k(1_00_000, 2_00_000, 5000);
  const p: Record<Key, number> = { stock: k(50_000, 1_10_000), debtors: k(40_000, 90_000), machinery, bank: k(10_000, 40_000), creditors: k(30_000, 60_000), bills: k(8000, 24_000) };
  const q: Record<Key, number> = { stock: k(60_000, 1_40_000), debtors: k(60_000, 1_30_000), machinery, bank: k(20_000, 70_000), creditors: k(30_000, 70_000), bills: k(8000, 30_000) };
  const opening = net((i) => p[i]);
  const capB = Math.round((opening * rng.pick([30, 35, 40])) / 1_000_000) * 10_000;
  const capA = opening - capB;
  const [dA, dB, month] = [k(24_000, 60_000), k(18_000, 48_000), k(1500, 4000, 500)];
  const worn = (machinery * dep) / 100;
  const closing = net((i) => q[i]) - worn;
  const profit = profitByComparison({ opening, closing, drawings: dA + dB, fresh: 0 });
  const [iA, iB, salary] = [(capA * rate) / 100, (capB * rate) / 100, 12 * month];
  const rest = profit - iA - iB - salary;
  const [sA, sB] = [(rest * x) / (x + y), (rest * y) / (x + y)];
  const [endA, endB] = [capA + iA + sA - dA, capB + iB + salary + sB - dB];
  if (!clean(worn, iA, iB, sA, sB, endA, endB) || rest < 30_000 || dA === dB || closing === opening) return null;
  const line = (v: Record<Key, number>, keys: readonly Key[]): [string, number][] => keys.map((i) => [L[i], v[i]]);

  return {
    prompt: {
      text: `${a} and ${b} are partners and share profits in the ratio ${x}:${y}. They keep no complete books. From the lists below find the profit for the year ended 31 March 2026, divide it, and prepare the capital accounts of the partners.`,
      tables: [listOf('Listed balances', [...OWNED, ...OWED].map((i): [string, number, number] => [L[i], p[i], q[i]]), ['1 April 2025', '31 March 2026'])],
    },
    conventions: [
      `On 1 April 2025 the capital of ${b} was ${inr(capB)}. The rest of the capital on that date belonged to ${a}.`,
      `${a} drew ${inr(dA)} and ${b} drew ${inr(dB)} during the year. No interest is charged on drawings.`,
      `Interest at ${rate}% a year is allowed on the capitals of 1 April 2025. ${b} is entitled to a salary of ${inr(month)} a month, which has not been paid.`,
      `Machinery is to be depreciated by ${dep}%. It is listed at its value of 1 April 2025 on both dates.`,
    ],
    checkpoints: [
      check('opening', 'Combined capital on 1 April 2025', opening, 'All assets less creditors and bills payable.'),
      check('closing', 'Combined capital on 31 March 2026', closing, 'The same for the last day, with the machinery one year older.'),
      check('profit', 'Profit of the firm, before salary and interest', profit, 'Closing capital and the drawings of both partners, less the opening capital.', (o) => (o.closing ?? 0) + dA + dB - (o.opening ?? 0)),
      check('rest', 'Profit left to be shared in the ratio', rest, 'After the salary and the interest on both capitals.', (o) => (o.profit ?? 0) - salary - (((o.opening ?? 0) * rate) / 100)),
      check('capital', `Closing capital of ${a}`, endA, `Start from the opening capital of ${a}. Interest and share come in, drawings go out.`, (o) => Math.round(((o.opening ?? 0) - capB) * (100 + rate) + ((o.rest ?? 0) * x * 100) / (x + y)) / 100 - dA),
    ],
    answer: [
      {
        text: '**Statements of affairs**',
        tables: [
          twoSided('Statement of affairs on 1 April 2025', [...line(p, OWED), ['Combined capital (balancing figure)', opening]], line(p, OWNED), ['Liabilities', 'Assets']),
          twoSided('Statement of affairs on 31 March 2026', [...line(q, OWED), ['Combined capital (balancing figure)', closing]],
            [['Stock', q.stock], ['Debtors', q.debtors], [`Machinery, ${num(machinery)} − ${num(worn)}`, machinery - worn], ['Bank', q.bank]], ['Liabilities', 'Assets']),
        ],
      },
      {
        text: '**Profit of the firm and its division**',
        tables: [
          listOf('Profit', [['Combined closing capital', closing], [`Add: Drawings, ${num(dA)} + ${num(dB)}`, dA + dB], ['Less: Combined opening capital', opening], ['**Profit of the firm**', profit]]),
          account('Profit and Loss Appropriation Account', ['₹'],
            [[`To Salary of ${b}`, salary], [`To Interest on capital: ${a}`, iA], [`To Interest on capital: ${b}`, iB], [`To Share of ${a}, ${x}/${x + y}`, sA], [`To Share of ${b}, ${y}/${x + y}`, sB]],
            [['By Profit of the firm', profit]]),
        ],
      },
      {
        text: '**Capital accounts**',
        tables: [
          account('Partners’ Capital Accounts', [a, b],
            [['To Drawings', dA, dB], ['To Balance c/d', endA, endB]],
            [['By Balance b/d', capA, capB], ['By Interest on capital', iA, iB], ['By Salary', null, salary], ['By Share of profit', sA, sB]]),
        ],
      },
      {
        text: `**Check.** ${inr(endA)} + ${inr(endB)} = ${inr(closing)}, the combined capital in the closing statement of affairs. The profit left after salary and interest was ${inr(rest)}.`,
      },
    ],
    guide: [
      step(1, `Combined opening capital of ${inr(opening)}, with ${inr(capA)} for ${a}`),
      step(1, `Combined closing capital of ${inr(closing)}, after depreciation of ${inr(worn)}`),
      step(1, `Profit of the firm of ${inr(profit)}, with the drawings of both partners added back`),
      step(1, `Salary of ${inr(salary)} and interest of ${inr(iA)} and ${inr(iB)} taken out of the profit`),
      step(1, `The remaining ${inr(rest)} shared in the ratio ${x}:${y}`),
      step(1, 'Capital accounts with a column for each partner'),
      step(1, 'The two closing capitals adding up to the combined figure'),
    ],
    watch: [
      'Find one profit for the firm. The closing capital of each partner is a result, not a starting point.',
      `The salary of ${b} has not been paid. It is credited to the capital account and is no liability beside it here.`,
      'The machinery shows the same value on both dates, so the year’s depreciation is still to be charged.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (c: number) => (i: Key) => read(s, L[i], c);
  const [capB = NaN, dA = NaN, dB = NaN, month = NaN] = noteFigures(s);
  const [rate = NaN, dep = NaN] = notePercents(s);
  const [, x, y] = /ratio (\d):(\d)/.exec(s.prompt.text)?.map(Number) ?? [];
  const opening = net(v(1));
  const closing = net(v(2)) - (v(2)('machinery') * dep) / 100;
  const profit = closing - opening + dA + dB;
  const rest = profit - 12 * month - (opening * rate) / 100;
  const share = (rest * (x ?? NaN)) / ((x ?? NaN) + (y ?? NaN));
  const capital = (opening - capB) + ((opening - capB) * rate) / 100 + share - dA;
  return agrees(s, { opening, closing, profit, rest, capital });
}

export const partnersUnit = unitsFor('A40')(2, 'Profit of two partners and its division', 'Statements of affairs, the division of profit and capital accounts', { build, verify });
