import { describe, expect, it } from 'vitest';
import { BY_STAGE, CASH, COST, DEP, NOTIONAL, RISE, SHARE, WAYS, WIP, pack } from '@/content/C/C19.pack';
import { templates } from '@/generators/C/C19';
import { packSuite } from './C01.suite';

describe('C19 topic pack', () => {
  packSuite(pack, templates, 12);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
  });

  it('the worked example agrees with a hand working', () => {
    // 12,00,000 + 7,20,000 + 90,000 + 1,20,000 + 60,000 = 21,90,000. 24,60,000 - 21,90,000 = 2,70,000.
    expect([DEP, COST, CASH, NOTIONAL]).toEqual([60_000, 2_190_000, 1_920_000, 270_000]);
    // 1,80,000 x 80% = 1,44,000; held back 1,26,000. 24,60,000 - 1,26,000 - 19,20,000 = 4,14,000.
    expect(SHARE).toEqual({ taken: 144_000, reserve: 126_000 });
    expect(WIP).toBe(414_000);
    expect(COST + SHARE.taken - CASH).toBe(WIP);
  });

  it('the near-completion table, the clause and the standard agree with a hand working', () => {
    // 3,50,000 x 85% = 2,97,500; x 80% = 2,38,000. 3,50,000 x 90% = 3,15,000; x 80% = 2,52,000.
    expect(WAYS).toMatchObject({ totalCost: 3_650_000, total: 350_000, byWork: 297_500, byWorkAndCash: 238_000, byCost: 315_000, byCostAndCash: 252_000 });
    expect(RISE).toBe(37_500);
    expect(BY_STAGE).toBe(210_000);
  });
});
