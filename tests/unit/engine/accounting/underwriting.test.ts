import { describe, expect, it } from 'vitest';
import { partLiability, spreadExcess, underwrite, underwritingCommission } from '@/engine/accounting/underwriting';

const col = (xs: ReturnType<typeof underwrite>, k: 'contract' | 'total' | 'unmarked' | 'before') => xs.map((x) => x[k]);

describe('underwriting', () => {
  it('shares unmarked applications in the ratio of the gross liability', () => {
    const lines = underwrite([{ gross: 50_000, marked: 20_000 }, { gross: 30_000, marked: 12_000 }, { gross: 20_000, marked: 8000 }], { received: 70_000 });
    // 30,000 unmarked: 15,000, 9,000 and 6,000.
    expect(col(lines, 'unmarked')).toEqual([15_000, 9000, 6000]);
    expect(col(lines, 'contract')).toEqual([15_000, 9000, 6000]);
  });

  it('credits the excess of one to the others, again and again', () => {
    // A is 4,000 over: B and C bear it 3:2.
    expect(spreadExcess([-4000, 9000, 6000], [5, 3, 2])).toEqual([0, 6600, 4400]);
    // B goes under after A's excess and passes 500 on to C.
    expect(spreadExcess([-4000, 1900, 6000], [5, 3, 2])).toEqual([0, 0, 3900]);
  });

  it('shares unmarked applications by what is left after marked ones', () => {
    const lines = underwrite([{ gross: 50_000, marked: 20_000 }, { gross: 30_000, marked: 20_000 }], { received: 60_000, shareBy: 'gross less marked' });
    // 20,000 unmarked in the ratio 30,000 : 10,000.
    expect(col(lines, 'contract')).toEqual([15_000, 5000]);
  });

  it('credits firm shares to their taker or to all, and leaves the same total', () => {
    const us = [{ gross: 60_000, marked: 16_000, firm: 8000 }, { gross: 40_000, marked: 20_000, firm: 2000 }];
    const own = underwrite(us, { received: 76_000, firmCredit: 'own' });
    const all = underwrite(us, { received: 76_000, firmCredit: 'all' });
    // Pool 30,000 against 40,000, shared 3:2.
    expect(col(own, 'contract')).toEqual([18_000, 6000]);
    expect(col(all, 'contract')).toEqual([20_000, 4000]);
    expect(col(own, 'total').reduce((a, b) => a + b)).toBe(24_000 + 10_000);
    expect(col(all, 'total').reduce((a, b) => a + b)).toBe(24_000 + 10_000);
  });

  it('limits a part underwriter to what is unsubscribed', () => {
    expect(partLiability({ issue: 100_000, gross: 60_000, marked: 40_000, received: 85_000 })).toBe(15_000);
    expect(partLiability({ issue: 100_000, gross: 60_000, marked: 52_000, received: 85_000 })).toBe(8000);
    expect(partLiability({ issue: 100_000, gross: 60_000, marked: 62_000, received: 85_000 })).toBe(0);
  });

  it('works commission on every share underwritten, at the issue price', () => expect(underwritingCommission(50_000, 12, 4)).toBe(24_000));
});
