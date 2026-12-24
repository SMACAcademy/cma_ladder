import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A59';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A59', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A59.d1', 'A59.d2']));
  deskSuite(units, { noAccounts: ['A59.d1', 'A59.d2'] });
});

/** Each question worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the draft profit', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/profit of ₹ 57,50,000 .*₹ 6,40,000 by FIFO and ₹ 5,75,000 .*1 April 2021 for ₹ 16,00,000.*over 10 years.*put at 4 years.*Rent of ₹ 75,000.*profit of ₹ 2,40,000/);
    // Book value 8,00,000 over 4 years. 57,50,000 − 65,000 − 40,000 − 2,40,000, then − 75,000.
    expect(values(s)).toEqual({ now: 200_000, extra: 40_000, before: 5_405_000, profit: 5_330_000 });
  });

  it('the two tests of size', () => {
    const s = deskSheet(unit(2), 11);
    expect((s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]))).toEqual([135, 36, 43, 22, 33, 7, 237, 17, 81, 31, 27, 23]);
    // 135 + 36 + 43 + 22 − 7 = 229, and 27 + 23 more a year later.
    expect(values(s)).toEqual({ net: 229, short: 21, turnover: 237, high: 81, next: 279 });
  });

  it('meets companies within the limit on borrowings, and companies above it', () => {
    const small = Array.from({ length: 60 }, (_, i) => deskSheet(unit(2), i + 1)).filter((s) => (values(s).high ?? 0) <= 50).length;
    expect(small).toBeGreaterThan(15);
    expect(small).toBeLessThan(45);
  });
});
