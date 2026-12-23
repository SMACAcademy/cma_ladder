import { describe, expect, it } from 'vitest';
import { JOB, RATE, SUPPLEMENT, UNDER, pack } from '@/content/C/C12.pack';
import { templates } from '@/generators/C/C12';
import { packSuite } from './C01.suite';

describe('C12 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the machine hour rate agrees with a hand working', () => {
    // 72,600 ÷ 2,200 = 33; 1,54,000 ÷ 2,200 = 70; 80,000 ÷ 2,000 = 40; 30,000 ÷ 2,000 = 15; 5 × 8 = 40.
    expect(RATE).toEqual({ setup: 103, running: 198 });
    expect(JOB.charge).toBe(309 + 3960);
  });

  it('the under-absorption agrees with a hand working', () => {
    // 5,94,000 − 18,000 × 30 = 54,000; (54,000 − 18,000) ÷ (6,000 + 2,000 + 1,000) = 4.
    expect(UNDER).toBe(54_000);
    expect(SUPPLEMENT).toBe(4);
  });
});
