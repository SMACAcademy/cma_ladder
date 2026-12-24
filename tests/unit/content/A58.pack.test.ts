import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A58.pack';
import { templates } from '@/generators/A/A58';
import { packSuite } from './C01.suite';

describe('A58 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the four looms hold by hand', () => {
    expect(P.lines.map((l) => l.open)).toEqual([300_000, 200_000, 100_000]);
    expect(P.lines[2]?.close).toBe(0);
    expect(P.due).toBe(220_000);
    expect(P.bookAll).toBe(400_000 * 0.9 * 0.9);
    expect(P.bookAll - P.due).toBe(104_000);
    expect([P.bookBack, P.agreed]).toEqual([162_000, 128_000]);
    expect(P.bookBack - P.agreed).toBe(34_000);
    expect(P.due - P.agreed).toBe(92_000);
    expect(P.RESALE.sold - P.RESALE.repairs - P.due).toBe(15_000);
  });

  it('the trading account holds by hand and balances', () => {
    expect([P.year.matured, P.year.closeHire, P.year.loss, P.year.profit]).toEqual([570_000, 265_000, 6000, 111_000]);
    expect(250_000 + 20_000 + 600_000 + 53_000 + 111_000).toBe(1_034_000);
    expect(50_000 + 120_000 + 560_000 + 9000 + 265_000 + 30_000).toBe(1_034_000);
    expect(570_000 + 212_000 + 9000 - 200_000 - 480_000).toBe(111_000);
  });

  it('the questions of the pack hold by hand', () => {
    expect((240_000 * 60) / 160 - (160_000 * 60) / 160).toBe(30_000);
    expect(0.6 * (240_000 - 160_000)).toBe(48_000);
    expect(7 * 1000 - 4000).toBe(3000);
    // Goods valued below the sum due: the rest is written off, then the resale.
    expect(158_000 - 130_000 - 12_000 - (176_000 - 130_000)).toBe(-30_000);
  });
});
