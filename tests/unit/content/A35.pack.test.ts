import { describe, expect, it } from 'vitest';
import { DIVIDEND, NEW, NEXT, pack } from '@/content/A/A35.pack';
import { templates } from '@/generators/A/A35';
import { packSuite } from './C01.suite';

describe('A35 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    // Two thirds of 43,650 is 29,100; two thirds of the first bill is 20,000; two thirds of 45,000 is owed.
    expect(NEXT.ownPartOfFirst).toBeCloseTo(20_000, 6);
    expect(NEXT.remitted).toBeCloseTo(9100, 6);
    expect(NEXT.owed).toBeCloseTo(30_000, 6);
    expect(DIVIDEND).toBe(12_000);
    // 30,000 and 3 months at 12%.
    expect(NEW).toBe(30_900);
  });

  it('Rohan’s account agrees on both sides', () => {
    // Dr 30,000 + 10,000 + 45,000; Cr 10,000 + 45,000 + 12,000 + 18,000.
    const example = pack.lesson.find((b) => b.type === 'example');
    const last = example?.type === 'example' ? example.table?.rows.at(-1) : undefined;
    expect(last).toEqual(['Total', '85,000', '85,000']);
  });
});
