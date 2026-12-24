import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A61';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A61', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A61.d1', 'A61.d2', 'A61.d3']));
  deskSuite(units, { noAccounts: ['A61.d3'] });
});

/** Each question worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the import with a forward contract', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/^On 1 January 2027 .*US\$ 40,000, payable.*at ₹ 89, .*₹ 86 on 1 January 2027, ₹ 86\.50 on 31 March 2027 and ₹ 88\.50/);
    // Premium 1,20,000 for five months, three of them in this year.
    expect(values(s)).toEqual({ goods: 3_440_000, share: 72_000, owed: 3_460_000, paid: 3_560_000, rest: 48_000 });
  });

  it('the machine and the dollar loan', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/US\$ 45,000.*5 equal instalments.*life of 10 years.*₹ 85 on 1 April 2025, ₹ 88 on 31 March 2026 and ₹ 87 on/);
    // 38,25,000 + 1,35,000 = 39,60,000, less a tenth. Then 35,64,000 − 36,000 = 35,28,000, less a ninth.
    expect(values(s)).toEqual({ d1: 135_000, dep1: 396_000, d2: 36_000, dep2: 392_000, left: 3_136_000 });
  });

  it('the factory abroad', () => {
    const s = deskSheet(unit(3), 11);
    expect((s.prompt.tables?.[0]?.rows ?? []).map((r) => (r[1] === '—' ? r[2] : r[1]))).toEqual(['58,000', '16,000', '16,000', '13,000', '50,000', '18,000', '75,000', '16,000', '80,000', '1,71,000']);
    expect(s.prompt.text).toMatch(/₹ 84 on 1 April 2026, ₹ 86 on the average of the year and ₹ 86\.50/);
    // Assets 1,03,000. Capital 75,000 × 2.50 and profit 12,000 × 0.50.
    expect(values(s)).toEqual({ assets: 8_909_500, profit: 1_032_000, reserve: 187_500 + 6000, total: 8_909_500 + 68_000 * 86, own: 58_000 * 84 });
  });
});
