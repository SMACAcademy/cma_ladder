/** A33.d1: Machinery Account for two years on the written down value, with a purchase, a sale and a replacement. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { firstDay, lastDay, listed, pickTrader, line, money, statement, words } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const MONTHS: Record<string, number> = { '30 June': 3, '30 September': 6, '31 December': 9 };
const LEFT: Record<string, number> = { '1 July': 9, '1 October': 6, '1 January': 3 };

function build(rng: Rng): DeskSheet | null {
  const rate = rng.pick([10, 20]);
  const f = rate / 100;
  const [m, k] = [rng.pick([3, 6, 9]), rng.pick([3, 6, 9])];
  const old = rng.step(40_000, 1_20_000, 8000);
  const all = old + rng.step(1_20_000, 3_20_000, 20_000);
  const install = rng.step(2000, 8000, 1000);
  const price = rng.step(48_000, 1_44_000, 8000) - install;
  const added = price + install;
  const next = rng.step(56_000, 1_60_000, 8000);
  const dep1 = all * f + (added * f * m) / 12;
  const close1 = all + added - dep1;
  const oldNow = old * (1 - f);
  const oldDep = (oldNow * f * k) / 12;
  const book = oldNow - oldDep;
  const result = rng.pick([-1, 1]) * rng.step(2000, 9000, 500);
  const sale = book + result;
  const nextDep = (next * f * (12 - k)) / 12;
  const restDep = (close1 - oldNow) * f;
  const dep2 = oldDep + nextDep + restDep;
  const close2 = close1 - oldNow - restDep + next - nextDep;
  if (!clean(all * f, (added * f * m) / 12, close1, oldNow, oldDep, book, nextDep, restDep, close2) || sale < 5000 || new Set([dep1, dep2, book, Math.abs(result), close1, close2]).size < 6) return null;
  const [buy, sell, replace] = [firstDay(m, 2024), lastDay(k, 2025), firstDay(12 - k, 2025)];
  const firm = pickTrader(rng);
  const word = result > 0 ? 'profit' : 'loss';
  return {
    prompt: {
      text: `${firm} charges depreciation directly to the Machinery Account. The transactions below took place in the two years ended 31 March 2026. All payments were made by cheque.\n\nPrepare the Machinery Account for both years, and show the result of the sale as a working.`,
      tables: [
        listed(['Date', 'Transaction'], [
          ['1 April 2024', `The account had a balance of ${inr(all)}. This included machine A at ${inr(old)}.`],
          [buy, `Machine B was bought for ${inr(price)}, and ${inr(install)} was paid to install it.`],
          [sell, `Machine A was sold for ${inr(sale)}.`],
          [replace, `Machine C was bought for ${inr(next)}.`],
        ]),
      ],
    },
    conventions: [`Depreciation is ${rate}% a year on the written down value, for the months in use.`],
    checkpoints: [
      money('dep1', 'Depreciation of the year ended 31 March 2025', dep1, `A full year on the opening balance, and ${m} months on machine B with its installation.`),
      money('close1', 'Balance on 31 March 2025', close1, 'Opening balance and machine B, less the depreciation.', (o) => all + added - (o.dep1 ?? 0)),
      money('book', 'Book value of machine A when it was sold', book, `Take off a full year first, and then ${k} months on what is left.`),
      money('result', `${word === 'profit' ? 'Profit' : 'Loss'} on the sale of machine A`, Math.abs(result), 'Compare the price with the book value on that day.', (o) => Math.abs(sale - (o.book ?? 0))),
      money('dep2', 'Depreciation of the year ended 31 March 2026', dep2, 'Three parts: machine A until the sale, machine C since its purchase, and the rest for the whole year.'),
      money('close2', 'Balance on 31 March 2026', close2, 'Work through the account: opening balance, purchase, sale with its result, and depreciation.', (o) => (o.close1 ?? 0) + next - sale + result - (o.dep2 ?? 0)),
    ],
    answer: [
      {
        text: '**1. Workings**',
        tables: [
          statement('Machines, year by year', [
            ['Written down value on 1 April 2024', old, all - old, null, null],
            ['Bought', null, null, added, null],
            ['Depreciation to 31 March 2025', -old * f, -(all - old) * f, (-added * f * m) / 12, null],
            ['**Balance on 31 March 2025**', oldNow, (all - old) * (1 - f), added - (added * f * m) / 12, null],
            ['Bought', null, null, null, next],
            ['Depreciation in 2025-26', -oldDep, -(all - old) * (1 - f) * f, -(added - (added * f * m) / 12) * f, -nextDep],
            [`Book value on ${sell}`, book, null, null, null],
            ['Sale price', sale, null, null, null],
            [`**${word === 'profit' ? 'Profit' : 'Loss'} on sale**`, Math.abs(result), null, null, null],
            ['**Balance on 31 March 2026**', null, (all - old) * (1 - f) ** 2, (added - (added * f * m) / 12) * (1 - f), next - nextDep],
          ], ['Machine A', 'Other old machines', 'Machine B', 'Machine C']),
        ],
      },
      {
        text: '**2. Ledger**',
        tables: [
          account('Machinery Account, year ended 31 March 2025', ['₹'], [['1 April 2024 To Balance b/d', all], [`${buy} To Bank A/c (B)`, price], [`${buy} To Bank A/c (installing B)`, install]], [['31 March 2025 By Depreciation A/c', dep1], ['31 March 2025 By Balance c/d', close1]]),
          account(
            'Machinery Account, year ended 31 March 2026',
            ['₹'],
            [['1 April 2025 To Balance b/d', close1], ...(result > 0 ? [[`${sell} To Profit and Loss A/c (profit on sale)`, result] as const] : []), [`${replace} To Bank A/c (C)`, next]],
            [[`${sell} By Bank A/c (sale of A)`, sale], ...(result < 0 ? [[`${sell} By Profit and Loss A/c (loss on sale)`, -result] as const] : []), [`${sell} By Depreciation A/c (A)`, oldDep], ['31 March 2026 By Depreciation A/c', dep2 - oldDep], ['31 March 2026 By Balance c/d', close2]],
          ),
        ],
      },
      { text: `**3. Total depreciation of 2025-26:** ${inr(oldDep)} on machine A and ${inr(dep2 - oldDep)} on the machines kept, together ${inr(dep2)}.` },
    ],
    guide: [
      step(1, `Depreciation of the first year, ${inr(dep1)}, with ${m} months on machine B`),
      step(0.5, 'Installation added to the cost of machine B'),
      step(1, `First account closed with a balance of ${inr(close1)}`),
      step(1, `Book value of machine A on the day of the sale, ${inr(book)}`),
      step(1, `The ${word} on the sale of ${inr(Math.abs(result))}, on the correct side of the account`),
      step(1, `Depreciation of the second year: ${inr(oldDep)} on machine A and ${inr(dep2 - oldDep)} on the others`),
      step(1, `Second account closed with a balance of ${inr(close2)}`),
      step(0.5, 'Dates, and balances brought down'),
    ],
    watch: [
      'Machine A is charged up to the day of the sale. Show this before the result of the sale.',
      'The second year is charged on the balance of each machine, and not on its cost.',
      `A ${word} on sale goes to the ${word === 'profit' ? 'debit' : 'credit'} of the Machinery Account.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = Number(words(s, /is (\d+)% a year/)) / 100;
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const [r1, r2, r3, r4] = rows.map((r) => r[0] ?? '') as [string, string, string, string];
  const [all, old] = line(s, r1) as [number, number];
  const added = line(s, r2).reduce((a, b) => a + b, 0);
  const sale = line(s, r3)[0] as number;
  const next = line(s, r4)[0] as number;
  const day = (d: string) => d.split(' ').slice(0, 2).join(' ');
  const held = MONTHS[day(r3)] as number;
  const b1 = added - (added * f * (LEFT[day(r2)] as number)) / 12;
  const rest1 = (all - old) * (1 - f);
  const a1 = old * (1 - f);
  const book = a1 * (1 - (f * held) / 12);
  const nextDep = (next * f * (LEFT[day(r4)] as number)) / 12;
  const [close1, close2] = [a1 + rest1 + b1, (rest1 + b1) * (1 - f) + next - nextDep];
  return agrees(s, { dep1: all + added - close1, close1, book, result: Math.abs(sale - book), dep2: a1 - book + (rest1 + b1) * f + nextDep, close2 });
}

export const machineryUnit = unitsFor('A33')(1, 'Machinery bought, sold and replaced', 'Machinery Account for two years, on the written down value', { build, verify });
