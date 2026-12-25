import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A84.pack';
import { templates } from '@/generators/A/A84';
import { packSuite } from './C01.suite';

describe('A84 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the lamps of the lesson hold by hand', () => {
    // 24,00,000 ÷ 8,000 + 50; 5,00,000 − 4,00,000; 900 × 350 + 100 × 260.
    expect([P.unitCost, P.idle, P.markedNrv]).toEqual([350, 100_000, 260]);
    expect([P.good, P.marked, P.stock, P.writeDown]).toEqual([315_000, 26_000, 341_000, 9000]);
  });

  it('the questions of the pack hold by hand', () => {
    expect(300 + 500_000 / 12_500).toBe(340);
    expect((500 * 380 + 6000) / 500).toBe(392);
    expect((760_000 / 4750) * 150).toBe(24_000);
    expect(400 * 8500 + 200 * 9000).toBe(5_200_000);
    expect(Math.min(250_000, 270_000) - 190_000).toBe(60_000);
    expect(12_000 * 45 + 5000 * 45).toBe(765_000);
  });
});
