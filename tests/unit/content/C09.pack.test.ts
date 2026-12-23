import { describe, expect, it } from 'vitest';
import { PLANS, pack } from '@/content/C/C09.pack';
import { templates } from '@/generators/C/C09';
import { packSuite } from './C01.suite';

describe('C09 topic pack', () => {
  packSuite(pack, templates, 15);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
  });

  it('the worked example agrees with a hand working', () => {
    // 40 allowed at 100. Halsey: 4,000; 3,200 + 400; 2,000 + 1,000; 1,200 + 1,400.
    expect(PLANS.map((p) => p.halsey)).toEqual([4000, 3600, 3000, 2600]);
    // Rowan: 4,000; 3,200 x 1.2; 2,000 x 1.5; 1,200 x 1.7.
    expect(PLANS.map((p) => p.rowan)).toEqual([4000, 3840, 3000, 2040]);
    expect(PLANS.map((p) => p.load)).toEqual([2400, 1920, 1200, 720]);
    expect(PLANS.every((p) => p.rowanHour < 200)).toBe(true);
    const text = JSON.stringify(pack.lesson);
    for (const x of ['₹ 3,600', '₹ 3,840', '₹ 216.67', '₹ 170']) expect(text).toContain(x);
  });
});
