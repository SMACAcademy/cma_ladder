import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A62';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A62', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A62.d1', 'A62.d2', 'A62.d3']));
  deskSuite(units, { noAccounts: ['A62.d3'] });
});

/** Each question worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the machine by two methods', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/₹ 45,60,000 on 1 July 2025 .*₹ 13,68,000 .*20% a year/);
    // Net 31,92,000: 9 months at 20% is 15%. Full cost 45,60,000 less 6,84,000 is 38,76,000.
    expect(values(s)).toEqual({ first: 478_800, second: 542_640, full: 775_200, release: 232_560, left: 1_162_800 - 232_560 });
  });

  it('the refund', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/^On 1 April 2024 .*₹ 39,60,000 .*₹ 8,40,000 .*life of 12 years/);
    // 31,20,000 less 2 × 2,60,000. Then 34,40,000 over 10 years. Deferred: 8,40,000 less 2 × 70,000.
    expect(values(s)).toEqual({ book: 2_600_000, later: 344_000, deferred: 700_000, charge: 140_000, same: 330_000 });
  });

  it('the five grants', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.conventions.join(' ')).toMatch(/10% of the total investment of ₹ 1,10,00,000.*₹ 20,00,000 for a plot.*₹ 9,60,000 for a machine.*10 years.*1 October 2026.*₹ 4,75,000 towards.*₹ 2,50,000 in 2026-27.*₹ 1,50,000 in 2027-28 and ₹ 5,50,000.*₹ 6,00,000 as relief/);
    // Six months of 96,000. Training: the state meets half of the cost.
    expect(values(s)).toEqual({ reserve: 3_100_000, release: 48_000, matched: 125_000, income: 773_000, carried: 912_000 + 350_000 });
  });
});
