/** A42.d3: two past years divided wrongly, put right by one entry. */
import { appropriate, pastAdjustment, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, listed, money, partnersAccount, partnersTable, people, ratioIn, row, sum } from './A42.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const L = { capital: 'Fixed capital', current: 'Current account, 1 April 2026 (Cr.)' } as const;

function build(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const [a, , c] = names;
  const ratio = rng.pick([[3, 2, 1], [5, 3, 2], [2, 2, 1], [4, 3, 2], [3, 1, 1], [1, 2, 2]] as const) as readonly number[];
  const cap = [rng.step(2_00_000, 5_00_000, 50_000), rng.step(1_00_000, 3_00_000, 50_000), rng.step(50_000, 2_00_000, 50_000)];
  const [right, wrong] = rng.pick([[10, 6], [8, 5], [10, 12], [6, 9], [12, 8]] as const);
  const salary = rng.step(12_000, 36_000, 3000);
  const parts = sum(ratio);
  const iocRight = cap.map((x) => (2 * x * right) / 100);
  const iocWrong = cap.map((x) => (2 * x * wrong) / 100);
  const all = 1000 * parts * rng.int(30, 60) + sum(iocRight) + 2 * salary;
  const p1 = 1000 * Math.round((all * (0.42 + 0.14 * rng.next())) / 1000);
  const p2 = all - p1;
  const left = all - sum(iocRight) - 2 * salary;
  const leftWrong = all - sum(iocWrong);
  const due = appropriate({ profit: all, ratio, interestOnCapital: iocRight, salaries: [0, 0, 2 * salary] });
  const given = shareOut(leftWrong, [1, 1, 1]).map((x, i) => x + (iocWrong[i] ?? 0));
  const net = pastAdjustment(due.credit, given);
  const open = cap.map(() => rng.step(20_000, 60_000, 1000));
  const close = open.map((x, i) => x + (net[i] ?? 0));
  if (!clean(leftWrong / 3, ...due.shares, ...close, ...net.map(Math.abs)) || p1 === p2 || Math.min(p1, p2) < 1_00_000 || net.some((x) => Math.abs(x) < 500)) return null;
  if (net[0] === given[0]) return null;
  const word = (x: number) => `${num(Math.abs(x))} ${x > 0 ? 'Cr.' : 'Dr.'}`;
  const dr = names.flatMap((n, i): [string, number][] => ((net[i] ?? 0) < 0 ? [[`${n}’s Current`, -(net[i] ?? 0)]] : []));
  const cr = names.flatMap((n, i): [string, number][] => ((net[i] ?? 0) > 0 ? [[`${n}’s Current`, net[i] ?? 0]] : []));
  const col = (xs: readonly number[]) => [...xs.map(num), num(sum(xs))];

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} with fixed capitals. The deed allows interest on capital at ${right}% a year and a salary of ${inr(salary)} a year to ${c}, and shares the remaining profit ${ratio.join(':')}.\n\nThe profits of the years to 31 March 2025 and 31 March 2026 were ${inr(p1)} and ${inr(p2)}. In both years interest on capital was allowed at ${wrong}%, the salary was forgotten, and the rest was shared equally. The mistakes were found in April 2026, after the accounts had been closed.\n\n(a) Prepare a statement that shows what each partner should have received for the two years and what was given.\n(b) Pass the journal entry that puts it right.\n(c) Show the partners’ current accounts after the entry.`,
      tables: [partnersTable(names, [[L.capital, ...cap], [L.current, ...open]], 'Amounts in ₹')],
    },
    conventions: ['The profits are after all charges and before any appropriation. The capitals did not change in the two years.', 'The accounts of the two years are not opened again. No interest is charged on the differences.'],
    checkpoints: [
      money('left', 'Profit of the two years that should have been shared', left, 'Both profits, less interest at the rate of the deed and the salary, each for two years.'),
      money('leftWrong', 'Profit of the two years that was shared', leftWrong, 'Both profits, less interest at the rate used by mistake.'),
      money('due', `Total due to ${a}`, due.credit[0] ?? 0, 'Interest for two years and the share in the ratio of the deed.', (o) => (iocRight[0] ?? 0) + ((o.left ?? 0) * (ratio[0] ?? 0)) / parts),
      money('given', `Total given to ${a}`, given[0] ?? 0, 'Interest at the wrong rate and one third of the rest.', (o) => (iocWrong[0] ?? 0) + (o.leftWrong ?? 0) / 3),
      money('entry', `Amount entered for ${a}, debit or credit`, Math.abs(net[0] ?? 0), 'The difference between what was due and what was given.', (o) => Math.abs((o.due ?? 0) - (o.given ?? 0))),
      money('last', `Amount entered for ${c}, debit or credit`, Math.abs(net[2] ?? 0), 'Do not forget the salary of two years.', (o) => Math.abs((iocRight[2] ?? 0) + 2 * salary + ((o.left ?? 0) * (ratio[2] ?? 0)) / parts - (iocWrong[2] ?? 0) - (o.leftWrong ?? 0) / 3)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          {
            caption: 'Statement of adjustment for the two years (₹)',
            head: ['Particulars', ...names, 'Total'],
            rows: [
              [`Interest on capital at ${right}%`, ...col(iocRight)],
              ['Salary', '', '', num(2 * salary), num(2 * salary)],
              [`Share of ${num(left)}, ${ratio.join(':')}`, ...col(due.shares)],
              ['**Due (A)**', ...col(due.credit).map((x) => `**${x}**`)],
              [`Interest on capital at ${wrong}%`, ...col(iocWrong)],
              [`Share of ${num(leftWrong)}, equally`, ...col(shareOut(leftWrong, [1, 1, 1]))],
              ['**Given (B)**', ...col(given).map((x) => `**${x}**`)],
              ['**Adjustment (A − B)**', ...net.map((x) => `**${word(x)}**`), '**Nil**'],
            ],
          },
        ],
      },
      { text: '**(b)**', tables: [journal('Journal, April 2026', [{ dr, cr, why: `Being the profits of 2024-25 and 2025-26, which were divided wrongly, adjusted between the partners` }])] },
      {
        text: '**(c)**',
        tables: [partnersAccount('Partners’ Current Accounts (₹)', names, dr.length > 0 ? [row('To Adjustment of past profits', net.map((x) => Math.max(0, -x)))] : [], [row('By Balance b/d', open), row('By Adjustment of past profits', net.map((x) => Math.max(0, x)))])],
      },
      {
        text: `**Working notes**\n1. Profits of the two years: ${inr(p1)} + ${inr(p2)} = ${inr(all)}.\n2. Should have been shared: ${inr(all)} − ${inr(sum(iocRight))} − ${inr(2 * salary)} = ${inr(left)}.\n3. Was shared: ${inr(all)} − ${inr(sum(iocWrong))} = ${inr(leftWrong)}, or ${inr(leftWrong / 3)} each.`,
      },
    ],
    guide: [
      step(1, `Interest on capital at ${right}% for two years, and the salary of ${inr(2 * salary)}`),
      step(1, `Remaining profit of ${inr(left)} divided ${ratio.join(':')}`),
      step(1, `What was given: interest at ${wrong}% and ${inr(leftWrong / 3)} each`),
      step(1, 'Differences for all three partners, which add up to nothing'),
      step(1, 'Journal entry with the right sides: credit for one who received too little'),
      step(0.5, 'A narration that names the years and the reason'),
      step(1.0, 'Current accounts with opening balances and the adjustment'),
      step(0.5, 'Closing balances'),
    ],
    watch: [
      'Both the statement of what is due and that of what was given must add up to the total profit of the two years.',
      'Interest and salary are for two years.',
      'All adjustments go through the current accounts, as the capitals are fixed. With fluctuating capitals they would go through the capital accounts.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const r = ratioIn(s);
  const [p1, p2] = [g(/2026 were ₹ ([\d,]+) and/), g(/2026 were ₹ [\d,]+ and ₹ ([\d,]+)/)];
  const [right, wrong] = [g(/deed allows interest on capital at (\d+)%/) / 100, g(/was allowed at (\d+)%/) / 100];
  const cap = [1, 2, 3].map((i) => figure(s, L.capital, i));
  const salary = g(/salary of ₹ ([\d,]+) a year/);
  // Year by year, then added.
  const part = (p: number, i: number) => ({
    left: p - sum(cap) * right - salary,
    was: p - sum(cap) * wrong,
    due: (cap[i] ?? NaN) * right + (i === 2 ? salary : 0) + ((p - sum(cap) * right - salary) * (r[i] ?? NaN)) / sum(r),
    given: (cap[i] ?? NaN) * wrong + (p - sum(cap) * wrong) / 3,
  });
  const both = (i: number) => [part(p1, i), part(p2, i)] as const;
  const add = (i: number, k: 'left' | 'was' | 'due' | 'given') => both(i)[0][k] + both(i)[1][k];
  const round = (x: number) => Math.round(x * 100) / 100;
  return agrees(s, {
    left: round(add(0, 'left')), leftWrong: round(add(0, 'was')), due: round(add(0, 'due')), given: round(add(0, 'given')),
    entry: round(Math.abs(add(0, 'due') - add(0, 'given'))), last: round(Math.abs(add(2, 'due') - add(2, 'given'))),
  });
}

export const pastUnit = unitsFor('A42')(3, 'Two past years put right', 'A statement of adjustment, one journal entry and current accounts', { build, verify });
