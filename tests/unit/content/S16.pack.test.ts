import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { CLOUD_COLUMNS, toolsPicture } from '@/content/S/S16.drawing';
import { pack } from '@/content/S/S16.pack';
import { templates } from '@/generators/S/S16';
import { packSuite } from './C01.suite';

describe('S16 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the picture: from own machines to SaaS the user looks after one layer less each time', () => {
    expect(CLOUD_COLUMNS.map((c) => c.user)).toEqual([4, 3, 2, 1]);
    const svg = toolsPicture();
    expect([...svg.matchAll(/>you</g)]).toHaveLength(10);
    expect([...svg.matchAll(/>provider</g)]).toHaveLength(6);
  });

  it('the figures of the example and of the written questions are right', () => {
    expect(60_000 / (100 * 200 - 5000)).toBe(4);
    const hired = (4 * 10 + 20 * 2) * 12_000;
    expect([20 * 90_000 - hired, hired, 20 * 90_000 - 4 * 12 * 12_000]).toEqual([840_000, 960_000, 1_224_000]);
    const gross = ((3000 * 0.8 * 6) / 60) * 240;
    expect([180_000 / (gross - 12_000), 180_000 / gross, 180_000 / (72_000 - 12_000), 180_000 / (gross + 12_000)].map((x) => toDecimals(x, 1))).toEqual(['3.9', '3.1', '3.0', '2.6']);
  });
});
