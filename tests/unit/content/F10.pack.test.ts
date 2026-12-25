import { describe, expect, it } from 'vitest';
import { FIRM, OUT, pack } from '@/content/F/F10.pack';
import { templates } from '@/generators/F/F10';
import { packSuite } from './C01.suite';

describe('F10 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the balance sheet of the example balances and gives the ratios printed', () => {
    expect(FIRM.fixed + OUT.current).toBe(OUT.employed + OUT.owed);
    expect([OUT.gross, OUT.operating, OUT.after]).toEqual([1_800_000, 840_000, 540_000]);
    expect(OUT.current / OUT.owed).toBe(2);
    expect((OUT.current - FIRM.stock) / OUT.owed).toBeCloseTo(1.07, 2);
    expect(OUT.operating / FIRM.interest).toBe(7);
    expect(FIRM.cost / ((FIRM.stock + FIRM.openStock) / 2)).toBe(7);
    expect((((FIRM.debtors + FIRM.openDebtors) / 2) * 12) / (FIRM.sales * FIRM.creditShare)).toBe(1.5);
    expect(OUT.operating / OUT.employed).toBeCloseTo(0.24, 10);
    expect(OUT.after / OUT.equity).toBeCloseTo(0.216, 10);
    const eps = OUT.after / OUT.shares;
    expect([eps, FIRM.price / eps, FIRM.dividend / eps]).toEqual([3.6, 15, 0.5]);
    expect((100 * FIRM.dividend) / FIRM.price).toBeCloseTo(3.33, 2);
    expect(FIRM.tax / (OUT.operating - FIRM.interest)).toBe(0.25);
  });

  it('the figures of the cards hold', () => {
    expect((2 * 6 - 9) / (2 - 1)).toBe(3);
    expect((590_000 - 50_000) / 2_700_000).toBe(0.2);
    expect(42 / 5).toBe(8.4);
  });

  it('the payment in the second check can be met from the bank, and gives the ratios printed', () => {
    const paid = 150_000;
    expect(FIRM.bank).toBeGreaterThanOrEqual(paid);
    expect([(OUT.current - paid) / (OUT.owed - paid), (OUT.current - paid) / OUT.owed, OUT.current / (OUT.owed - paid)]).toEqual([2.25, 1.8, 2.5]);
    const q = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []))[1]!;
    expect(q.prompt.text).toContain('₹ 1,50,000');
    expect(JSON.stringify(q)).toContain('rises to 2.25:1');
  });
});
