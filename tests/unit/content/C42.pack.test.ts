import { describe, expect, it } from 'vitest';
import { V, pack } from '@/content/C/C42.pack';
import { templates } from '@/generators/C/C42';
import { packSuite } from './C01.suite';

describe('C42 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect(V.price).toBe(5400 - 2800);
    expect(V.value).toEqual({ budget: 180_000, standard: 192_000, volume: 12_000, mix: -24_000 + 18_000, quantity: 12_000 + 6000, total: 113_400 + 81_200 - 180_000 });
    expect(V.margin).toEqual({ budget: 42_000, standard: 43_800, volume: 1800, mix: -2400, quantity: 4200, total: 540 * 60 + 560 * 25 - 42_000 });
    // Mix in rupees: 1,92,000 at 2 : 1. Margins of 25% and 20%.
    const mix = (108_000 - 128_000) * 0.25 + (84_000 - 64_000) * 0.2;
    expect([mix, V.margin.volume - mix]).toEqual([-1000, 2800]);
    // Market: 250 jars from its size, 150 lost in share, at an average margin of 42.
    expect([250 * 42, -150 * 42]).toEqual([10_500, -6300]);
    expect(10_500 - 6300).toBe(V.margin.quantity);
  });
});
