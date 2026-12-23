import { describe, expect, it } from 'vitest';
import { AVERAGE, FIFO, pack } from '@/content/C/C08.pack';
import { templates } from '@/generators/C/C08';
import { packSuite } from './C01.suite';

describe('C08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
  });

  it('the worked example agrees with a hand working', () => {
    // FIFO: 200 x 50 + 150 x 60 = 19,000; 150 x 60 + 50 x 70 = 12,500; 100 x 70 left.
    expect(FIFO.map((l) => l.amount)).toEqual([10_000, 18_000, 19_000, 10_500, 12_500]);
    expect(FIFO[4]?.balanceValue).toBe(7000);
    // Average: 28,000 / 500 = 56; 350 x 56 = 19,600; (8,400 + 10,500) / 300 = 63; 200 x 63 = 12,600; 100 x 63 left.
    expect(AVERAGE.map((l) => l.amount)).toEqual([10_000, 18_000, 19_600, 10_500, 12_600]);
    expect(AVERAGE.map((l) => l.balance[0]?.rate)).toEqual([50, 56, 56, 63, 63]);
    expect(AVERAGE[4]?.balanceValue).toBe(6300);
    const text = JSON.stringify(pack.lesson);
    for (const x of ['₹ 31,500', '₹ 32,200', '₹ 7,000', '₹ 6,300']) expect(text).toContain(x);
  });
});
