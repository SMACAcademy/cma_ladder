import { describe, expect, it } from 'vitest';
import { FUNNEL, funnelPicture } from '@/content/S/S17.drawing';
import { pack } from '@/content/S/S17.pack';
import { templates } from '@/generators/S/S17';
import { packSuite } from './C01.suite';

describe('S17 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the picture shows the figures of the example', () => {
    const f = FUNNEL;
    expect([f.shown / f.reach, f.clicks / f.shown, f.buyers / f.clicks, f.cost / f.clicks, f.cost / f.buyers, (f.buyers * f.price) / f.cost, f.margin - f.cost / f.buyers]).toEqual([2.5, 0.02, 0.04, 12, 300, 4, 150]);
    const svg = funnelPicture();
    for (const text of ['1,00,000', '40,000 people', '2% click', '4% buy', '₹ 12 a click', '₹ 300 a buyer']) expect(svg).toContain(text);
  });

  it('the figures of the example, cards and written questions are right', () => {
    expect([3000 / 15, 24_000 / (2000 * 0.05), (500 * 4 * 90) / 10_000]).toEqual([200, 240, 18]);
    expect([(90 * 100) / 3, (((90 * 100) / 3) * 100) / 2, 90 / 0.05, (90 * 100) / 2]).toEqual([3000, 150_000, 1800, 4500]);
    expect([36_000 / (4000 * 0.03), 30_000 / (1500 * 0.08), 36_000 / 4000, 30_000 / 1500]).toEqual([300, 250, 9, 20]);
    expect((150_000 * 30) / 100 - 50_000).toBe(-5000);
  });
});
