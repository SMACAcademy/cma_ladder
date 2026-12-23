import { describe, expect, it } from 'vitest';
import { BEST, MATERIAL, OFFICE, PRICE, PRIME, TOTAL, WAGES, WORKS, WORKS_OH, pack, plan } from '@/content/C/C18.pack';
import { templates } from '@/generators/C/C18';
import { packSuite } from './C01.suite';

describe('C18 topic pack', () => {
  packSuite(pack, templates, 12);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
  });

  it('the job cost sheet agrees with a hand working', () => {
    // 60,000 + 18,000 + 4,000 + 3,000 = 85,000; + 10,800 + 1,200 = 97,000; + 19,400 = 1,16,400; ÷ 0.8 = 1,45,500.
    expect([MATERIAL, WAGES, PRIME, WORKS_OH, WORKS, OFFICE, TOTAL, PRICE]).toEqual([60_000, 22_000, 85_000, 12_000, 97_000, 19_400, 116_400, 145_500]);
  });

  it('the batch table agrees with a hand working', () => {
    expect(BEST).toBe(2000);
    // 40 x 400 + 250 x 4; 20 x 400 + 500 x 4; 10 x 400 + 1,000 x 4; 5 x 400 + 2,000 x 4; 4 x 400 + 2,500 x 4.
    expect([500, 1000, 2000, 4000, 5000].map((s) => plan(s).total)).toEqual([17_000, 10_000, 8000, 10_000, 11_600]);
  });
});
