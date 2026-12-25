import { describe, expect, it } from 'vitest';
import { LAYER_NOTES, stagesPicture } from '@/content/S/S15.drawing';
import { pack } from '@/content/S/S15.pack';
import { templates } from '@/generators/S/S15';
import { LAYERS } from '@/generators/S/S15.stages';
import { packSuite } from './C01.suite';

describe('S15 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the picture and the questions use the same seven layers in the same order', () => {
    expect(LAYER_NOTES.map(([n]) => n)).toEqual([...LAYERS]);
    expect([...stagesPicture().matchAll(/<rect /g)]).toHaveLength(10);
  });

  it('the figures of the example, the cards and the written questions are right', () => {
    expect(300_000 / 30_000 + 2).toBe(12);
    expect(300_000 / 120_000 + 2).toBe(4.5);
    expect((500_000 - 50_000) / (50 - 5)).toBe(10_000);
    expect(600_000 / 200_000 + 3).toBe(6);
    expect(80_000 + 40 * 10_000).toBe(430_000 + 5 * 10_000);
    expect([Math.round(430_000 / 35), 350_000 / 40, Math.round(510_000 / 35)]).toEqual([12_286, 8750, 14_571]);
  });
});
