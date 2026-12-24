import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A65';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A65.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A65', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A65.d1', 'A65.d2', 'A65.d3', 'A65.d4', 'A65.d5']));
  deskSuite(units, { theory: ['A65.d5'], noAccounts: ['A65.d1', 'A65.d2', 'A65.d3', 'A65.d4'] });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('three groups', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.text).toMatch(/3,800 equity shares .* ₹ 30 a share .* ₹ 40 on allotment with the premium, and ₹ 40 on the first/);
    expect(s.prompt.tables![0]!.rows.map((r) => r.slice(1).join(' of '))).toEqual(['800 of 800', '2,800 of 1,400', '8,000 of 1,600']);
    // Second: 1,400 × 30 = 42,000 of 56,000 due. Third: 6,400 × 30 = 1,92,000, of which 64,000 and 64,000 are kept.
    expect(values(s)).toEqual({ toAllotment: 106_000, toCalls: 64_000, refund: 64_000, cashAllot: 46_000, cashCall: 88_000 });
  });

  it('from the applications to the reissue', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/57,000 equity shares of ₹ 10 each at a premium of ₹ 4\. ₹ 2 a share .* ₹ 7 on allotment .* ₹ 5 on/);
    expect(s.prompt.text).toMatch(/for 87,000 shares.* for 11,000 shares[^]*allotted 720 shares[^]*allotted 800 shares[^]*Later 1,270 shares[^]*₹ 8 each/);
    // 720 × 7 − 240 × 2 = 4,560. 960 × 2 = 1,920 and 800 × 5 = 4,000. 1,920 + 2,750 − 2,540 = 2,130.
    expect(values(s)).toEqual({ excess: 38_000, late: 4560, cash: 356_440, forfeited: 5920, reserve: 2130, left: 1250 });
  });

  it('notes to accounts', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toMatch(/70,000 equity shares for cash at a premium of ₹ 4\. .* a call of ₹ 2 a share[^]*workshop for ₹ 1,40,000[^]*On 700 equity shares .* another 2,600 equity shares/);
    expect(s.conventions[0]).toContain('narrower uses');
    // 79,300 × 10 − 5,200 + 5,600. 80,000 × 4 − 39,000 of commission on equity shares.
    expect(values(s)).toEqual({ vendor: 100_000, called: 793_000, capital: 793_400, gross: 320_000, net: 281_000 });
  });

  it('interest on calls', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/28,000 equity shares .* ₹ 30 a share fell due on 1 May 2026, .* ₹ 40 a share on 1 October 2026/);
    expect(s.prompt.text).toMatch(/holds 1,000 shares.* on 1 September 2026.* holds 900 shares[^]*9% a year on calls in arrears and at 8%/);
    // 30,000 for 4 months, 36,000 for 5 months.
    expect(values(s)).toEqual({ cash1: 846_000, earned: 900, late: 30_900, owed: 1200, cash2: 1_084_000 });
  });
});
