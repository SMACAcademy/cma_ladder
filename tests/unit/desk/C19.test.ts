import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C19';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number): DeskUnit => units.find((u) => u.id === `C19.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

deskSuite(units, { theory: ['C19.d5'], noAccounts: ['C19.d3'] });

it('numbers its units in order', () => {
  expect(units.map((u) => u.id)).toEqual([1, 2, 3, 4, 5, 6].map((n) => `C19.d${n}`));
});

/** One question of each kind worked by hand; the first lines repeat the printed figures. */
describe('contracts worked by hand', () => {
  it('contract account with depreciation charged', () => {
    const s = deskSheet(unit(1), 12);
    expect(cells(s)).toEqual([
      '₹ 39,00,000', '₹ 6,79,700', '₹ 1,58,000', '₹ 16,000', '₹ 4,000', '₹ 29,000', '₹ 5,23,000', '₹ 28,000', '₹ 1,59,000',
      '10% of wages earned (paid and outstanding)', 'Cost ₹ 4,44,000, for 4 months', '₹ 15,79,500, being 90% of work certified', '₹ 79,000',
    ]);
    expect(s.conventions[0]).toContain('15% a year');
    // Materials 7,88,700; wages 5,51,000; overheads 55,100; sub-contract 1,59,000; depreciation 22,200: 15,76,000.
    // Certified 17,55,000 (45%). Profit 18,34,000 − 15,76,000 = 2,58,000; a third is 86,000; 90% of it 77,400.
    expect(values(s)).toEqual({ dep: 22200, cost: 1576000, certified: 1755000, notional: 258000, taken: 77400, reserve: 180600 });
  });

  it('contract account with plant at cost, and the balance sheet', () => {
    const s = deskSheet(unit(2), 12);
    expect(cells(s)).toEqual([
      '₹ 45,00,000', '₹ 9,68,625', '₹ 5,19,000', '₹ 11,000', '₹ 88,000', '₹ 79,000', '₹ 2,82,000', 'Had cost ₹ 90,000', '₹ 48,000',
      '₹ 18,00,000', '₹ 61,000', '₹ 16,20,000',
    ]);
    expect(s.conventions[0]).toContain('25% a year');
    expect(s.prompt.tables?.[0]?.rows[7]?.[0]).toContain('31 August 2025');
    // Returned 90,000 less 5 months 9,375 = 80,625; left 1,92,000 less 48,000 = 1,44,000.
    // 19,47,625 − 80,625 − 1,44,000 − 48,000 = 16,75,000. Profit 1,86,000; a third 62,000; 90% 55,800; held back 1,30,200.
    expect(values(s)).toEqual({ back: 80625, left: 144000, cost: 1675000, notional: 186000, taken: 55800, wip: 1861000 - 130200 - 1620000 });
  });

  it('estimated profit near completion', () => {
    const s = deskSheet(unit(3), 12);
    expect(cells(s)).toEqual(['₹ 26,63,500 | ₹ 2,60,500', '₹ 14,66,000 | ₹ 1,74,000', '₹ 3,91,000 | ₹ 38,000', '25% | 25%']);
    for (const x of ['₹ 63,00,000', '₹ 53,55,000', '₹ 42,84,000', '₹ 27,000']) expect(s.prompt.text).toContain(x);
    // To date 26,63,500 + 14,66,000 + 3,91,000 + 3,66,500 = 48,87,000; further 2,60,500 + 1,74,000 + 38,000 + 43,500 + 27,000 = 5,43,000.
    // Profit 8,70,000. Certified 85%, cost 90%, cash 80%.
    expect(values(s)).toEqual({ totalCost: 5430000, total: 870000, byWork: 739500, byWorkCash: 591600, byCost: 783000, byCostCash: 626400 });
    expect(s.answer.at(-1)?.text).toContain('by work certified, reduced for cash');
  });

  it('a contract with an escalation clause', () => {
    const s = deskSheet(unit(4), 12);
    expect(cells(s)).toEqual(['₹ 26,00,000', '₹ 4,20,000', '₹ 3,12,500', '₹ 2,96,500', '₹ 39,000', '₹ 11,70,000', '₹ 79,000', '₹ 8,77,500']);
    for (const x of ['more than 10%', 'go up by 40%', 'risen by 20%', 'wage rates by 25%']) expect(s.prompt.text).toContain(x);
    // Old 3,50,000 and 2,50,000. Beyond 10%: 35,000 + 37,500 = 72,500; 40% = 29,000. Cost 10,68,000.
    // 11,70,000 + 29,000 + 79,000 − 10,68,000 = 2,10,000; 45% certified: 70,000 × 75% = 52,500.
    expect(values(s)).toEqual({ oldM: 350000, oldW: 250000, up: 29000, cost: 1068000, notional: 210000, taken: 52500 });
  });

  it('a contract finished in its second year', () => {
    const s = deskSheet(unit(6), 12);
    expect(cells(s)).toEqual([
      '₹ 48,00,000', '₹ 31,35,000', '₹ 33,60,000', '₹ 1,14,000', '₹ 30,24,000', '₹ 24,000', '₹ 2,16,000',
      '₹ 5,63,800', '₹ 4,14,000', '₹ 1,04,000', '₹ 69,000', '₹ 15,000',
    ]);
    for (const x of ['31 December 2025', 'to 90% of the contract price']) expect(s.prompt.text).toContain(x);
    expect(s.conventions[1]).toContain('10% a year');
    // 34,74,000 − 31,35,000 = 3,39,000; two-thirds 2,26,000, 90% of it 2,03,400; held back 1,35,600. Plant 2,16,000 less nine months 16,200.
    // Debits before profit 48,64,800; credits 1,35,600 + 15,000 + 1,99,800 + 48,00,000 = 51,50,400: profit 2,85,600.
    // Paid in all 43,20,000, of which 30,24,000 last year.
    expect(values(s)).toEqual({ notional: 339000, reserve: 135600, back: 199800, final: 285600, total: 489000, bank: 1296000 });
  });

  it('both fractions of the convention come up, and the profit taken never equals the profit held back', () => {
    for (const k of [1, 2, 4, 6]) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 100; seed++) {
        const s = deskSheet(unit(k), seed);
        seen.add(/(one-third|two-thirds) is taken/.exec(s.answer.map((p) => p.text).join(' '))?.[1] ?? '');
        const v = values(s);
        expect(v.taken! * 2).not.toBe(v.notional);
      }
      expect([...seen].sort()).toEqual(['one-third', 'two-thirds']);
    }
  });
});
