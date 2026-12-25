import { describe, expect, it } from 'vitest';
import { loanPicture, MINUTES, WAITS } from '@/content/S/S13.drawing';
import { pack } from '@/content/S/S13.pack';
import { templates } from '@/generators/S/S13';
import { packSuite } from './C01.suite';

describe('S13 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the picture: work and waits add up to six working days of 8 hours', () => {
    const work = MINUTES.reduce((a, b) => a + b, 0);
    const wait = WAITS.reduce((a, b) => a + b, 0) * 60;
    expect(work).toBe(90);
    expect(work + wait).toBe(6 * 8 * 60);
    expect(loanPicture()).toContain('waits 10.5 hours');
  });

  it('the example and the written figures are right', () => {
    expect((90 / 2880) * 100).toBeCloseTo(3.1, 1);
    expect(0.9 * 2 + 0.1 * 20).toBeCloseTo(3.8);
    expect(90 / (0.04 * 0.3)).toBeCloseTo(7500);
    expect([90 / 0.3, 90 / 0.04, 90 / (0.04 * 0.7)].map(Math.round)).toEqual([300, 2250, 3214]);
    expect(100 / (0.05 * 0.2)).toBeCloseTo(10000);
  });
});
