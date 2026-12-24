import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A57';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A57.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A57', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A57.d1', 'A57.d2', 'A57.d3', 'A57.d4']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the buyer’s ledger', () => {
    const s = deskSheet(unit(1), 7);
    expect(cells(s)).toEqual(['30,000', '1,06,600', '51,400', '61,600']);
    expect(s.prompt.text).toMatch(/Interest is 12% a year\..*at 10% a year on the reducing balance/);
    // 61,600 ÷ 1.12 = 55,000; 1,06,400 ÷ 1.12 = 95,000; 2,01,600 ÷ 1.12 = 1,80,000. Asset 2,10,000 × 0.81.
    expect(values(s)).toEqual({ cash: 210_000, interest: 11_400, owed: 55_000, asset: 170_100 });
  });

  it('the seller’s ledger', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/cost ₹ 1,80,000, .* was ₹ 2,57,000\. ₹ 80,000 .* ₹ 70,000, ₹ 90,000 and ₹ 60,000 /);
    // Interest 43,000 in the ratio 220 : 150 : 60. Balance 1,77,000 + 22,000 − 70,000 + 15,000 − 90,000.
    expect(values(s)).toEqual({ total: 43_000, first: 22_000, second: 15_000, balance: 54_000, profit: 99_000 });
  });

  it('interest suspense', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toMatch(/is ₹ 3,34,800\. ₹ 70,000 .* ₹ 1,06,480 .*Interest is 10%/);
    // Paid 3,89,440 in all. Net debt 2,64,800 × 1.1 − 1,06,480.
    expect(values(s)).toEqual({ total: 54_640, first: 26_480, suspense: 28_160, net: 184_800 });
  });

  it('asset accrual', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/₹ 2,05,000 .*₹ 40,000 .* ₹ 64,750, ₹ 63,750 and ₹ 92,000 .*Interest is 15%/);
    expect(s.conventions[1]).toContain('Depreciation is 12%');
    // 64,750 − 24,750 and 63,750 − 18,750. Asset 1,25,000 − 49,200.
    expect(values(s)).toEqual({ first: 40_000, second: 45_000, accrual: 75_800, debt: 80_000 });
  });
});
