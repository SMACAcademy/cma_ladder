import { describe, expect, it } from 'vitest';
import { bookAfter, excess, net, netCharge, newCharge, pack, release } from '@/content/A/A62.pack';
import { templates } from '@/generators/A/A62';
import { packSuite } from './C01.suite';

describe('A62 topic pack', () => {
  packSuite(pack, templates, 15);

  it('teaches the refund out of capital reserve and the disclosures', () => {
    const text = JSON.stringify(pack.lesson);
    expect(text).toMatch(/grant for land that went to capital reserve:\*\* reduce capital reserve/);
    expect(text).toMatch(/In the notes/);
  });

  it('the machine of the example, before and after the refund', () => {
    expect([net, netCharge, release]).toEqual([2_400_000, 240_000, 60_000]);
    expect(3_000_000 / 10 - release).toBe(netCharge);
    expect(bookAfter).toBe(1_920_000 + 600_000);
    expect(newCharge).toBe(315_000);
    expect(excess).toBe(120_000);
    // Over the whole life the full cost is written off.
    expect(2 * netCharge + 8 * newCharge).toBe(3_000_000);
  });
});
