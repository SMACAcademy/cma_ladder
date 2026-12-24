/** A40.d3: income of two years found from property and debts, and compared with what was declared. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, pickPerson, read } from './A38.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const L = { house: 'House, at cost', shares: 'Shares, at cost', equipment: 'Clinic equipment, at book value', fees: 'Fees due from patients', bank: 'Bank balances', loan: 'Housing loan', bills: 'Clinic bills unpaid' } as const;
const Y = { living: 'Living costs of the family', tax: 'Income tax paid', gift: 'Gift from a parent', sale: 'Profit on shares sold', shown: 'Professional income declared' } as const;
type Key = keyof typeof L;
type YKey = keyof typeof Y;
const OWNED = ['house', 'shares', 'equipment', 'fees', 'bank'] as const;
const OWED = ['loan', 'bills'] as const;
const net = (v: (x: Key) => number) => OWNED.reduce((a, x) => a + v(x), 0) - OWED.reduce((a, x) => a + v(x), 0);

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 5000) => rng.step(a, b, by);
  const first: Record<Key, number> = { house: k(20_00_000, 35_00_000, 50_000), shares: k(1_00_000, 3_00_000), equipment: k(3_00_000, 6_00_000), fees: k(30_000, 90_000), bank: k(60_000, 2_00_000), loan: k(10_00_000, 16_00_000, 20_000), bills: k(10_000, 40_000) };
  const next = (o: Record<Key, number>): Record<Key, number> => ({
    house: o.house, shares: o.shares + k(20_000, 1_20_000), equipment: o.equipment + k(-40_000, 80_000), fees: k(30_000, 1_00_000), bank: o.bank + k(20_000, 1_50_000), loan: o.loan - k(60_000, 1_40_000), bills: k(10_000, 40_000),
  });
  const second = next(first);
  const third = next(second);
  const w = [first, second, third].map((o) => net((x) => o[x])) as [number, number, number];
  const year = (): Record<YKey, number> => ({ living: k(2_40_000, 4_80_000), tax: k(40_000, 1_10_000), gift: k(50_000, 2_00_000), sale: k(10_000, 60_000), shown: 0 });
  const [one, two] = [year(), year()];
  const earned = (grown: number, o: Record<YKey, number>) => grown + o.living + o.tax - o.gift - o.sale;
  const [e1, e2] = [earned(w[1] - w[0], one), earned(w[2] - w[1], two)];
  const [h1, h2] = [k(20_000, 1_20_000), k(20_000, 1_20_000)];
  one.shown = e1 - h1;
  two.shown = e2 - h2;
  if (!clean(e1, e2, one.shown, two.shown, w[1] - w[0], w[2] - w[1]) || one.shown < 2_00_000 || two.shown < 2_00_000 || h1 === h2 || e1 === e2) return null;
  const who = pickPerson(rng);
  const dates = ['31 March 2024', '31 March 2025', '31 March 2026'];
  const col = (i: number) => [first, second, third][i] as Record<Key, number>;

  return {
    prompt: {
      text: `Dr ${who} runs a clinic and keeps no books. The tax office doubts the income that was declared for the two years to 31 March 2026. Use the property and debts below to find the professional income of each year, and the amount that was not declared.`,
      tables: [
        listOf('Property and debts', [...OWNED, ...OWED].map((x): [string, ...number[]] => [L[x], col(0)[x], col(1)[x], col(2)[x]]), dates),
        listOf('Facts of the two years', (Object.keys(Y) as YKey[]).map((x): [string, ...number[]] => [Y[x], one[x], two[x]]), ['2024-25', '2025-26']),
      ],
    },
    conventions: [
      'Shares are listed at cost. The profit on shares sold was received in cash and is not professional income.',
      'The clinic equipment is listed after depreciation, which is accepted as a cost of the profession.',
      'All other money came from the profession. Income tax is a private payment, and the living costs include the interest on the housing loan.',
    ],
    checkpoints: [
      check('net0', 'Net property on 31 March 2024', w[0], 'What was owned, less the loan and the unpaid bills.'),
      check('net2', 'Net property on 31 March 2026', w[2], 'The same sum for the last date.'),
      check('one', 'Professional income of 2024-25', e1, 'Growth of the net property, plus what was used up, less what was not earned in the clinic.'),
      check('two', 'Professional income of 2025-26', e2, 'Start from the net property of 31 March 2025. That date closes one year and opens the next.', (o) => (o.net2 ?? 0) - w[1] + two.living + two.tax - two.gift - two.sale),
      check('hidden', 'Income not declared in the two years together', h1 + h2, 'Your two incomes, less the two that were declared.', (o) => (o.one ?? 0) + (o.two ?? 0) - one.shown - two.shown),
    ],
    answer: [
      {
        text: '**Net property on the three dates**',
        tables: [
          listOf('Statements of affairs in columns', [
            ...OWNED.map((x): [string, ...number[]] => [L[x], col(0)[x], col(1)[x], col(2)[x]]),
            ['Total owned', ...[0, 1, 2].map((i) => OWNED.reduce((a, x) => a + col(i)[x], 0))],
            ...OWED.map((x): [string, ...number[]] => [`Less: ${L[x]}`, col(0)[x], col(1)[x], col(2)[x]]),
            ['**Net property**', ...w],
          ], dates),
        ],
      },
      {
        text: '**Income of each year**',
        tables: [
          listOf('Professional income', [
            ['Net property at the end', w[1], w[2]], ['Less: Net property at the start', w[0], w[1]], ['Growth', w[1] - w[0], w[2] - w[1]], ['Add: Living costs', one.living, two.living], ['Add: Income tax paid', one.tax, two.tax], ['Less: Gift from a parent', one.gift, two.gift], ['Less: Profit on shares sold', one.sale, two.sale],
            ['**Professional income**', e1, e2], ['Less: Income declared', one.shown, two.shown], ['**Not declared**', h1, h2],
          ], ['2024-25', '2025-26']),
        ],
      },
      { text: `Not declared in the two years: ${num(h1)} + ${num(h2)} = **${inr(h1 + h2)}**.` },
    ],
    guide: [
      step(1, `Net property of ${inr(w[0])} and ${inr(w[2])} on the first and the last date`),
      step(0.5, `Net property of ${inr(w[1])} on the middle date`),
      step(1, 'Growth of each year, with the middle date used twice'),
      step(1, 'Living costs and income tax added back in both years'),
      step(1, 'Gifts and the profit on shares taken out, as the clinic did not earn them'),
      step(1, `Income of ${inr(e1)} for 2024-25`),
      step(1, `Income of ${inr(e2)} for 2025-26`),
      step(0.5, `Total of ${inr(h1 + h2)} not declared`),
    ],
    watch: [
      'The loan falls when it is repaid. That raises the net property, though the money is gone from the bank.',
      'The shares are at cost, so a profit on a sale shows up only as money.',
      'The result is an income that explains the property. A forgotten gift or loan would change it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const w = [1, 2, 3].map((c) => net((x) => read(s, L[x], c))) as [number, number, number];
  const y = (c: number) => (x: YKey) => read(s, Y[x], c);
  const earned = (c: 1 | 2) => w[c] - w[c - 1]! + y(c)('living') + y(c)('tax') - y(c)('gift') - y(c)('sale');
  const [one, two] = [earned(1), earned(2)];
  return noteFigures(s).length === 0 && agrees(s, { net0: w[0], net2: w[2], one, two, hidden: one + two - y(1)('shown') - y(2)('shown') });
}

export const wealthUnit = unitsFor('A40')(3, 'Income found from property and debts of two years', 'Statements of affairs in columns and a statement of income', { build, verify });
