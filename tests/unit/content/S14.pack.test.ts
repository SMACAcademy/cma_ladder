import { describe, expect, it } from 'vitest';
import { loopPicture } from '@/content/S/S14.drawing';
import { pack } from '@/content/S/S14.pack';
import { templates } from '@/generators/S/S14';
import { packSuite } from './C01.suite';

describe('S14 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the picture shows four steps and three kinds of action', () => {
    expect([...loopPicture().matchAll(/<rect /g)]).toHaveLength(7);
  });

  it('the figures of the example and of the written questions are right', () => {
    expect((12.5 + 1.8) / 60).toBeCloseTo(0.238, 3);
    expect(1_000_000 * (0.18 - 0.12)).toBeCloseTo(60_000);
    expect((4_000_000 * 0.24 + 800_000 * 0.17) / 4_800_000).toBeCloseTo(0.228, 3);
    expect(800_000 * (0.17 - 0.11)).toBeCloseTo(48_000);
    expect(2000 * (235 - 150)).toBe(170_000);
  });
});
