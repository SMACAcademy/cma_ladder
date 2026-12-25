import { describe, expect, it } from 'vitest';
import { ALL_HOURS, BOTH, FLOUR, LABOUR, PRESENT, STANDARD, WORKED, pack } from '@/content/T/T21.pack';
import { templates } from '@/generators/T/T21';
import { packSuite } from './C01.suite';

describe('T21 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the bakery of the lesson, worked by hand', () => {
    expect(LABOUR).toBeCloseTo(110, 10);
    expect(FLOUR).toBeCloseTo(275 / 3, 10);
    expect(BOTH).toBeCloseTo((100 * (2_200_000 / 1_375_000)) / (1_920_000 / 1_160_000), 10);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['1.655', '1.600', '**96.7**', '**91.7**', '**110.0**', '₹ 3,60,000 + ₹ 8,00,000', '₹ 3,75,000 + ₹ 10,00,000']) expect(text).toContain(s);
  });

  it('the joinery of the lesson, worked by hand', () => {
    expect([ALL_HOURS, PRESENT, WORKED, STANDARD]).toEqual([2400, 2240, 2000, 1800]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['**90%**', '**75%**', '93.3%', '89.3%', '90.0%', '26 minutes in place of 30', '**12.5 minutes**']) expect(text).toContain(s);
    expect(2240 * 0.9).toBe(2016);
  });

  it('names the two efficiencies of labour, and says nothing about claims that the question does not give', () => {
    const text = JSON.stringify(pack);
    expect(text).toContain('productive efficiency of labour');
    expect(text).toContain('efficiency of utilisation of labour');
    expect(text).not.toContain('needed for few claims only');
  });

  it('the figures of the hand-written questions and cards hold', () => {
    expect([66 / 1.2 / 11, 50 / 10]).toEqual([5, 5]);
    expect(24 / 18).toBeCloseTo(4 / 3, 12);
    expect([30 / 8, 30 / 5, 16 / 8, 12 / 5]).toEqual([3.75, 6, 2, 2.4]);
    expect([1.1 / 0.88, 7.5 / 3, (20 * 15) / 240]).toEqual([1.25, 2.5, 1.25].map((x) => expect.closeTo(x, 10)));
  });
});
